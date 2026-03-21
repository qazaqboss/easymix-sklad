import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateRecipeDto } from './dto/create-recipe.dto';
import { CreateProductDto } from './dto/create-product.dto';

@Injectable()
export class RecipesService {
  constructor(private prisma: PrismaService) {}

  // ===== PRODUCTS =====

  async getProducts(query: { search?: string; category?: string }) {
    return this.prisma.product.findMany({
      where: {
        isActive: true,
        ...(query.search && {
          OR: [
            { name: { contains: query.search, mode: 'insensitive' } },
            { code: { contains: query.search, mode: 'insensitive' } },
          ],
        }),
        ...(query.category && { category: query.category }),
      },
      include: {
        recipes: { where: { isActive: true }, select: { id: true, name: true, version: true } },
        _count: { select: { batches: true } },
      },
      orderBy: { name: 'asc' },
    });
  }

  async createProduct(dto: CreateProductDto) {
    return this.prisma.product.create({ data: dto });
  }

  async updateProduct(id: string, dto: Partial<CreateProductDto>) {
    return this.prisma.product.update({ where: { id }, data: dto });
  }

  // ===== RECIPES =====

  async getRecipes(productId?: string) {
    return this.prisma.recipe.findMany({
      where: { ...(productId && { productId }) },
      include: {
        product: { select: { id: true, name: true, code: true, unit: true } },
        components: {
          include: { material: { select: { id: true, name: true, code: true, unit: true } } },
          orderBy: { sortOrder: 'asc' },
        },
      },
      orderBy: [{ productId: 'asc' }, { version: 'desc' }],
    });
  }

  async getRecipe(id: string) {
    const recipe = await this.prisma.recipe.findUnique({
      where: { id },
      include: {
        product: true,
        components: {
          include: {
            material: {
              include: {
                batches: {
                  where: { status: 'ACTIVE' },
                  select: { available: true },
                },
              },
            },
          },
          orderBy: { sortOrder: 'asc' },
        },
      },
    });
    if (!recipe) throw new NotFoundException('Рецептура не найдена');

    // Рассчитываем себестоимость
    const costPrice = await this.calculateCostPrice(recipe.id);
    return { ...recipe, costPrice };
  }

  async createRecipe(dto: CreateRecipeDto) {
    const product = await this.prisma.product.findUnique({ where: { id: dto.productId } });
    if (!product) throw new NotFoundException('Продукт не найден');

    // Получаем следующую версию
    const lastRecipe = await this.prisma.recipe.findFirst({
      where: { productId: dto.productId },
      orderBy: { version: 'desc' },
    });
    const version = (lastRecipe?.version ?? 0) + 1;

    return this.prisma.recipe.create({
      data: {
        productId: dto.productId,
        name: dto.name,
        version,
        outputQty: dto.outputQty,
        notes: dto.notes,
        isActive: false, // активируется отдельно
        components: {
          create: dto.components.map((c) => ({
            materialId: c.materialId,
            quantity: c.quantity,
            tolerance: c.tolerance,
            sortOrder: c.sortOrder,
          })),
        },
      },
      include: {
        components: { include: { material: true } },
        product: true,
      },
    });
  }

  async activateRecipe(id: string) {
    const recipe = await this.prisma.recipe.findUnique({ where: { id } });
    if (!recipe) throw new NotFoundException('Рецептура не найдена');

    // Деактивируем все версии этого продукта
    await this.prisma.recipe.updateMany({
      where: { productId: recipe.productId },
      data: { isActive: false },
    });

    // Активируем нужную
    return this.prisma.recipe.update({
      where: { id },
      data: { isActive: true },
    });
  }

  async copyRecipe(id: string) {
    const source = await this.prisma.recipe.findUnique({
      where: { id },
      include: { components: true },
    });
    if (!source) throw new NotFoundException('Рецептура не найдена');

    const lastRecipe = await this.prisma.recipe.findFirst({
      where: { productId: source.productId },
      orderBy: { version: 'desc' },
    });
    const version = (lastRecipe?.version ?? 0) + 1;

    return this.prisma.recipe.create({
      data: {
        productId: source.productId,
        name: `${source.name} (копия)`,
        version,
        outputQty: source.outputQty,
        notes: source.notes,
        isActive: false,
        components: {
          create: source.components.map((c) => ({
            materialId: c.materialId,
            quantity: c.quantity,
            tolerance: c.tolerance,
            sortOrder: c.sortOrder,
          })),
        },
      },
      include: { components: { include: { material: true } }, product: true },
    });
  }

  async calculateCostPrice(recipeId: string): Promise<number> {
    const recipe = await this.prisma.recipe.findUnique({
      where: { id: recipeId },
      include: {
        components: {
          include: {
            material: {
              include: {
                batches: {
                  where: { status: 'ACTIVE', currentQty: { gt: 0 } },
                  orderBy: { receivedDate: 'asc' },
                  select: { purchasePrice: true, currentQty: true },
                },
              },
            },
          },
        },
      },
    });

    if (!recipe) return 0;

    let totalCost = 0;
    for (const component of recipe.components) {
      const batches = component.material.batches;
      if (batches.length === 0) continue;

      // Средневзвешенная цена
      const totalQty = batches.reduce((s, b) => s + b.currentQty, 0);
      const weightedPrice = batches.reduce((s, b) => s + b.purchasePrice * b.currentQty, 0) / totalQty;
      totalCost += weightedPrice * component.quantity;
    }

    // Себестоимость на единицу продукции
    return totalCost / recipe.outputQty;
  }

  async checkMaterialAvailability(recipeId: string, plannedQty: number) {
    const recipe = await this.prisma.recipe.findUnique({
      where: { id: recipeId },
      include: {
        components: {
          include: {
            material: {
              include: {
                batches: {
                  where: { status: 'ACTIVE' },
                  select: { available: true },
                },
              },
            },
          },
        },
      },
    });

    if (!recipe) throw new NotFoundException('Рецептура не найдена');

    const multiplier = plannedQty / recipe.outputQty;
    const availability = recipe.components.map((c) => {
      const needed = c.quantity * multiplier;
      const available = c.material.batches.reduce((s, b) => s + b.available, 0);
      return {
        material: { id: c.materialId, name: c.material.name, unit: c.material.unit },
        needed,
        available,
        isSufficient: available >= needed,
      };
    });

    return {
      canProduce: availability.every((a) => a.isSufficient),
      items: availability,
    };
  }
}
