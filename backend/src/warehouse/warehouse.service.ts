import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class WarehouseService {
  constructor(private prisma: PrismaService) {}

  async getMaterials(q: any) {
    const where: any = { isActive: true };
    if (q.search) where.name = { contains: q.search, mode: 'insensitive' };
    if (q.category) where.category = q.category;
    return this.prisma.material.findMany({ where, orderBy: { name: 'asc' } });
  }

  async createMaterial(dto: any) {
    return this.prisma.material.create({ data: dto });
  }

  async getStock(q: any) {
    const batches = await this.prisma.materialBatch.groupBy({
      by: ['materialId','warehouseId'],
      _sum: { quantity: true, reserved: true },
      where: { status: 'AVAILABLE' }
    });
    const materials = await this.prisma.material.findMany();
    const warehouses = await this.prisma.warehouse.findMany();
    return batches.map(b => ({
      material: materials.find(m => m.id === b.materialId),
      warehouse: warehouses.find(w => w.id === b.warehouseId),
      quantity: b._sum.quantity || 0,
      reserved: b._sum.reserved || 0,
      available: (b._sum.quantity || 0) - (b._sum.reserved || 0),
    }));
  }

  async addBatch(dto: any) {
    const batch = await this.prisma.materialBatch.create({ data: { ...dto, status: 'AVAILABLE' } });
    await this.prisma.stockMovement.create({ data: { type: 'INCOME', materialId: dto.materialId, batchId: batch.id, quantity: dto.quantity, reason: 'Приход на склад' } });
    return batch;
  }

  async getBatches(q: any) {
    const where: any = {};
    if (q.materialId) where.materialId = q.materialId;
    if (q.warehouseId) where.warehouseId = q.warehouseId;
    if (q.status) where.status = q.status;
    return this.prisma.materialBatch.findMany({ where, include: { material: true, warehouse: true }, orderBy: { createdAt: 'asc' } });
  }

  async writeOff(dto: any) {
    const batch = await this.prisma.materialBatch.findUnique({ where: { id: dto.batchId } });
    if (!batch) throw new BadRequestException('Партия не найдена');
    if (batch.quantity < dto.quantity) throw new BadRequestException('Недостаточно материала');
    await this.prisma.materialBatch.update({ where: { id: dto.batchId }, data: { quantity: { decrement: dto.quantity } } });
    await this.prisma.stockMovement.create({ data: { type: 'EXPENSE_WRITE_OFF', materialId: batch.materialId, batchId: batch.id, quantity: dto.quantity, reason: dto.reason } });
    return { success: true };
  }

  async getMovements(q: any) {
    const where: any = {};
    if (q.materialId) where.materialId = q.materialId;
    if (q.type) where.type = q.type;
    return this.prisma.stockMovement.findMany({ where, orderBy: { createdAt: 'desc' }, take: 100 });
  }

  async getLowStock() {
    const materials = await this.prisma.material.findMany({ where: { isActive: true } });
    const result = [];
    for (const m of materials) {
      const agg = await this.prisma.materialBatch.aggregate({ where: { materialId: m.id, status: 'AVAILABLE' }, _sum: { quantity: true } });
      const qty = agg._sum.quantity || 0;
      if (qty <= m.minStock) result.push({ material: m, available: qty, minStock: m.minStock, deficit: m.minStock - qty });
    }
    return result;
  }

  async getWarehouses() { return this.prisma.warehouse.findMany({ where: { isActive: true } }); }
  async createWarehouse(dto: any) { return this.prisma.warehouse.create({ data: dto }); }
}
