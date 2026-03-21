import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateProductionOrderDto, CompleteProductionOrderDto } from './dto/create-production-order.dto';
import { MovementType, ProductionStatus, ReservationStatus } from '@prisma/client';

@Injectable()
export class ProductionService {
  constructor(private prisma: PrismaService) {}

  async getOrders(query: { status?: string; productId?: string }) {
    return this.prisma.productionOrder.findMany({
      where: {
        ...(query.status && { status: query.status as ProductionStatus }),
        ...(query.productId && { productId: query.productId }),
      },
      include: {
        product: { select: { id: true, name: true, code: true, unit: true } },
        recipe: { select: { id: true, name: true, version: true } },
        creator: { select: { id: true, name: true } },
        batch: { select: { id: true, batchNumber: true, currentQty: true } },
        reservations: { select: { id: true, quantity: true, status: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getOrder(id: string) {
    const order = await this.prisma.productionOrder.findUnique({
      where: { id },
      include: {
        product: true,
        recipe: { include: { components: { include: { material: true } } } },
        creator: { select: { id: true, name: true } },
        reservations: {
          include: {
            batch: {
              include: { material: { select: { name: true, code: true, unit: true } } },
            },
          },
        },
        batch: {
          include: {
            warehouse: true,
            components: {
              include: { materialBatch: { include: { material: true } } },
            },
          },
        },
      },
    });

    if (!order) throw new NotFoundException('Производственное задание не найдено');
    return order;
  }

  async createOrder(dto: CreateProductionOrderDto, userId: string) {
    // Проверяем рецептуру
    const recipe = await this.prisma.recipe.findUnique({
      where: { id: dto.recipeId },
      include: { components: { include: { material: true } } },
    });
    if (!recipe) throw new NotFoundException('Рецептура не найдена');
    if (!recipe.isActive) throw new BadRequestException('Рецептура не активна');

    // Проверяем наличие сырья и резервируем (FIFO)
    const multiplier = dto.plannedQty / recipe.outputQty;
    const reservations: { batchId: string; quantity: number }[] = [];

    for (const component of recipe.components) {
      const needed = component.quantity * multiplier;
      let remaining = needed;

      // FIFO — берём партии в порядке поступления
      const batches = await this.prisma.materialBatch.findMany({
        where: {
          materialId: component.materialId,
          status: 'ACTIVE',
          available: { gt: 0 },
        },
        orderBy: { receivedDate: 'asc' },
      });

      for (const batch of batches) {
        if (remaining <= 0) break;
        const take = Math.min(batch.available, remaining);
        reservations.push({ batchId: batch.id, quantity: take });
        remaining -= take;
      }

      if (remaining > 0) {
        throw new BadRequestException(
          `Недостаточно сырья "${component.material.name}". Нужно: ${needed.toFixed(2)}, доступно: ${(needed - remaining).toFixed(2)}`,
        );
      }
    }

    // Генерируем номер задания
    const orderNumber = await this.generateOrderNumber();

    // Создаём задание с резервированием
    const order = await this.prisma.$transaction(async (tx) => {
      const created = await tx.productionOrder.create({
        data: {
          orderNumber,
          productId: dto.productId,
          recipeId: dto.recipeId,
          plannedQty: dto.plannedQty,
          status: ProductionStatus.PLANNED,
          plannedStartDate: dto.plannedStartDate ? new Date(dto.plannedStartDate) : undefined,
          plannedEndDate: dto.plannedEndDate ? new Date(dto.plannedEndDate) : undefined,
          notes: dto.notes,
          createdBy: userId,
        },
      });

      // Создаём резервирования и обновляем остатки
      for (const res of reservations) {
        await tx.materialReservation.create({
          data: { orderId: created.id, batchId: res.batchId, quantity: res.quantity },
        });

        await tx.materialBatch.update({
          where: { id: res.batchId },
          data: {
            reserved: { increment: res.quantity },
            available: { decrement: res.quantity },
          },
        });
      }

      return created;
    });

    return this.getOrder(order.id);
  }

  async startOrder(id: string) {
    const order = await this.prisma.productionOrder.findUnique({ where: { id } });
    if (!order) throw new NotFoundException('Задание не найдено');
    if (order.status !== ProductionStatus.PLANNED) {
      throw new ConflictException('Задание уже запущено или завершено');
    }

    return this.prisma.productionOrder.update({
      where: { id },
      data: { status: ProductionStatus.IN_PROGRESS, actualStartDate: new Date() },
    });
  }

  async completeOrder(id: string, dto: CompleteProductionOrderDto, userId: string) {
    const order = await this.getOrder(id);
    if (order.status !== ProductionStatus.IN_PROGRESS) {
      throw new ConflictException('Задание должно быть в статусе "В работе"');
    }

    const product = await this.prisma.product.findUnique({ where: { id: order.productId } });
    if (!product) throw new NotFoundException('Продукт не найден');

    const batchNumber = this.generateProductBatchNumber(product.code);

    await this.prisma.$transaction(async (tx) => {
      // 1. Списываем зарезервированное сырьё
      const reservations = await tx.materialReservation.findMany({
        where: { orderId: id, status: ReservationStatus.RESERVED },
      });

      for (const res of reservations) {
        await tx.materialBatch.update({
          where: { id: res.batchId },
          data: {
            currentQty: { decrement: res.quantity },
            reserved: { decrement: res.quantity },
            // available уже был уменьшен при резервировании
          },
        });

        // Проставляем статус DEPLETED если пусто
        const batch = await tx.materialBatch.findUnique({ where: { id: res.batchId } });
        if (batch && batch.currentQty <= 0) {
          await tx.materialBatch.update({ where: { id: res.batchId }, data: { status: 'DEPLETED' } });
        }

        await tx.stockMovement.create({
          data: {
            type: MovementType.PRODUCTION,
            batchId: res.batchId,
            quantity: res.quantity,
            reason: `Списание на производство ${order.orderNumber}`,
            productionOrderId: id,
            createdBy: userId,
          },
        });

        await tx.materialReservation.update({
          where: { id: res.id },
          data: { status: ReservationStatus.CONSUMED },
        });
      }

      // 2. Рассчитываем фактическую себестоимость
      const totalMaterialCost = reservations.reduce((sum, res) => {
        // simplified — в реальности берём purchasePrice каждой партии
        return sum + res.quantity;
      }, 0);

      const costPrice = totalMaterialCost / dto.actualQty;

      // 3. Создаём партию ГП
      const productBatch = await tx.productBatch.create({
        data: {
          batchNumber,
          productId: order.productId,
          orderId: id,
          initialQty: dto.actualQty,
          currentQty: dto.actualQty,
          reserved: 0,
          available: dto.actualQty,
          costPrice,
          totalCost: costPrice * dto.actualQty,
          warehouseId: dto.warehouseId,
          expiryDate: dto.expiryDate ? new Date(dto.expiryDate) : undefined,
        },
      });

      // 4. Создаём трассировку
      for (const res of reservations) {
        await tx.productBatchComponent.create({
          data: {
            batchId: productBatch.id,
            materialBatchId: res.batchId,
            quantity: res.quantity,
          },
        });
      }

      // 5. Обновляем производственное задание
      await tx.productionOrder.update({
        where: { id },
        data: {
          status: ProductionStatus.COMPLETED,
          actualQty: dto.actualQty,
          actualEndDate: new Date(),
        },
      });
    });

    return this.getOrder(id);
  }

  async cancelOrder(id: string) {
    const order = await this.prisma.productionOrder.findUnique({ where: { id } });
    if (!order) throw new NotFoundException('Задание не найдено');
    if (order.status === ProductionStatus.COMPLETED) {
      throw new ConflictException('Нельзя отменить завершённое задание');
    }

    await this.prisma.$transaction(async (tx) => {
      // Освобождаем резервирование
      const reservations = await tx.materialReservation.findMany({
        where: { orderId: id, status: ReservationStatus.RESERVED },
      });

      for (const res of reservations) {
        await tx.materialBatch.update({
          where: { id: res.batchId },
          data: {
            reserved: { decrement: res.quantity },
            available: { increment: res.quantity },
          },
        });

        await tx.materialReservation.update({
          where: { id: res.id },
          data: { status: ReservationStatus.RELEASED },
        });
      }

      await tx.productionOrder.update({
        where: { id },
        data: { status: ProductionStatus.CANCELLED },
      });
    });

    return this.getOrder(id);
  }

  async getProductBatches(productId?: string) {
    return this.prisma.productBatch.findMany({
      where: { ...(productId && { productId }) },
      include: {
        product: { select: { name: true, code: true, unit: true } },
        warehouse: { select: { name: true } },
        productionOrder: { select: { orderNumber: true } },
        _count: { select: { components: true } },
      },
      orderBy: { producedDate: 'desc' },
    });
  }

  private async generateOrderNumber(): Promise<string> {
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
    const count = await this.prisma.productionOrder.count({
      where: { orderNumber: { startsWith: `PO-${dateStr}` } },
    });
    return `PO-${dateStr}-${String(count + 1).padStart(3, '0')}`;
  }

  private generateProductBatchNumber(productCode: string): string {
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
    const seq = String(Math.floor(Math.random() * 99) + 1).padStart(2, '0');
    return `${productCode}-${dateStr}-${seq}`;
  }
}
