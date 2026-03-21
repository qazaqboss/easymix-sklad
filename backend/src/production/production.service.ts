import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProductionService {
  constructor(private prisma: PrismaService) {}

  async getOrders(q: any) {
    const where: any = {};
    if (q.status) where.status = q.status;
    return this.prisma.productionOrder.findMany({ where, include: { product: true, recipe: true }, orderBy: { createdAt: 'desc' } });
  }

  async createOrder(dto: any) {
    const count = await this.prisma.productionOrder.count();
    const number = `PO-${new Date().getFullYear()}${String(new Date().getMonth()+1).padStart(2,'0')}-${String(count+1).padStart(4,'0')}`;
    return this.prisma.productionOrder.create({ data: { ...dto, number, status: 'PLANNED' }, include: { product: true, recipe: true } });
  }

  async getOrder(id: string) {
    const order = await this.prisma.productionOrder.findUnique({ where: { id }, include: { product: true, recipe: { include: { items: { include: { material: true } } } } } });
    if (!order) throw new NotFoundException('Задание не найдено');
    return order;
  }

  async startOrder(id: string) {
    return this.prisma.productionOrder.update({ where: { id }, data: { status: 'IN_PROGRESS', actualStart: new Date() } });
  }

  async completeOrder(id: string, dto: any) {
    const order = await this.prisma.productionOrder.findUnique({ where: { id }, include: { recipe: { include: { items: true } }, product: true } });
    if (!order) throw new NotFoundException();
    const actualQty = dto.actualQty || order.plannedQty;
    const factor = actualQty / order.recipe.yield;

    // Write off materials and calc cost
    let totalCost = 0;
    for (const item of order.recipe.items) {
      const needed = item.quantity * factor;
      const batches = await this.prisma.materialBatch.findMany({
        where: { materialId: item.materialId, status: 'AVAILABLE', quantity: { gt: 0 } },
        orderBy: { createdAt: 'asc' }
      });
      let remaining = needed;
      for (const batch of batches) {
        if (remaining <= 0) break;
        const use = Math.min(batch.quantity, remaining);
        totalCost += use * batch.unitPrice;
        remaining -= use;
        await this.prisma.materialBatch.update({ where: { id: batch.id }, data: { quantity: { decrement: use } } });
      }
    }

    const costPerUnit = totalCost / actualQty;
    const batchDate = new Date().toISOString().slice(0,10).replace(/-/g,'');
    const batchCount = await this.prisma.productBatch.count({ where: { productId: order.productId } });
    const batchNumber = `${order.product.code}-${batchDate}-${String(batchCount+1).padStart(2,'0')}`;

    await this.prisma.productBatch.create({
      data: { batchNumber, productId: order.productId, productionOrderId: id, quantity: actualQty, costPerUnit, totalCost, warehouseId: order.warehouseId, status: 'IN_STOCK' }
    });

    return this.prisma.productionOrder.update({ where: { id }, data: { status: 'COMPLETED', actualQty, actualEnd: new Date() } });
  }

  async cancelOrder(id: string) {
    return this.prisma.productionOrder.update({ where: { id }, data: { status: 'CANCELLED' } });
  }

  async getRecipes() {
    return this.prisma.recipe.findMany({ where: { isActive: true }, include: { product: true, items: { include: { material: true } } } });
  }

  async createRecipe(dto: any) {
    const { items, ...data } = dto;
    return this.prisma.recipe.create({ data: { ...data, items: { create: items } }, include: { product: true, items: { include: { material: true } } } });
  }

  async getProducts() { return this.prisma.product.findMany({ where: { isActive: true }, orderBy: { name: 'asc' } }); }
  async createProduct(dto: any) { return this.prisma.product.create({ data: dto }); }

  async getProductBatches(q: any) {
    const where: any = {};
    if (q.productId) where.productId = q.productId;
    if (q.status) where.status = q.status;
    return this.prisma.productBatch.findMany({ where, include: { product: true, productionOrder: true }, orderBy: { producedAt: 'desc' } });
  }
}
