import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateMaterialDto } from './dto/create-material.dto';
import { ReceiptDto } from './dto/receipt.dto';
import { WriteoffDto } from './dto/writeoff.dto';
import { CreateWarehouseDto } from './dto/create-warehouse.dto';
import { MovementType } from '@prisma/client';

@Injectable()
export class WarehouseService {
  constructor(private prisma: PrismaService) {}

  // ===== MATERIALS =====

  async getMaterials(query: { search?: string; category?: string; active?: string }) {
    return this.prisma.material.findMany({
      where: {
        isActive: query.active !== 'false',
        ...(query.search && {
          OR: [
            { name: { contains: query.search, mode: 'insensitive' } },
            { code: { contains: query.search, mode: 'insensitive' } },
          ],
        }),
        ...(query.category && { category: query.category }),
      },
      include: {
        batches: {
          where: { status: 'ACTIVE' },
          select: { currentQty: true, reserved: true, available: true },
        },
        _count: { select: { batches: true } },
      },
      orderBy: { name: 'asc' },
    });
  }

  async getMaterial(id: string) {
    const material = await this.prisma.material.findUnique({
      where: { id },
      include: {
        batches: {
          where: { status: 'ACTIVE' },
          include: { warehouse: true },
          orderBy: { receivedDate: 'asc' }, // FIFO
        },
      },
    });
    if (!material) throw new NotFoundException('Материал не найден');
    return material;
  }

  async createMaterial(dto: CreateMaterialDto, userId: string) {
    return this.prisma.material.create({
      data: { ...dto, createdBy: userId },
    });
  }

  async updateMaterial(id: string, dto: Partial<CreateMaterialDto>) {
    await this.getMaterial(id);
    return this.prisma.material.update({ where: { id }, data: dto });
  }

  // ===== WAREHOUSES =====

  async getWarehouses() {
    return this.prisma.warehouse.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    });
  }

  async createWarehouse(dto: CreateWarehouseDto) {
    return this.prisma.warehouse.create({ data: dto });
  }

  // ===== STOCK =====

  async getStock(warehouseId?: string) {
    const batches = await this.prisma.materialBatch.findMany({
      where: {
        status: 'ACTIVE',
        currentQty: { gt: 0 },
        ...(warehouseId && { warehouseId }),
      },
      include: {
        material: { select: { id: true, code: true, name: true, unit: true, category: true, minStock: true } },
        warehouse: { select: { id: true, code: true, name: true } },
      },
      orderBy: { receivedDate: 'asc' },
    });

    // Группируем по материалу
    const grouped = batches.reduce((acc, batch) => {
      const key = batch.materialId;
      if (!acc[key]) {
        acc[key] = {
          material: batch.material,
          totalQty: 0,
          totalReserved: 0,
          totalAvailable: 0,
          batches: [],
        };
      }
      acc[key].totalQty += batch.currentQty;
      acc[key].totalReserved += batch.reserved;
      acc[key].totalAvailable += batch.available;
      acc[key].batches.push(batch);
      return acc;
    }, {} as Record<string, any>);

    return Object.values(grouped);
  }

  async getBatches(materialId?: string, warehouseId?: string) {
    return this.prisma.materialBatch.findMany({
      where: {
        ...(materialId && { materialId }),
        ...(warehouseId && { warehouseId }),
        status: 'ACTIVE',
      },
      include: {
        material: { select: { name: true, code: true, unit: true } },
        warehouse: { select: { name: true, code: true } },
      },
      orderBy: { receivedDate: 'asc' }, // FIFO
    });
  }

  // ===== RECEIPT (Приход) =====

  async receipt(dto: ReceiptDto, userId: string) {
    const material = await this.prisma.material.findUnique({ where: { id: dto.materialId } });
    if (!material) throw new NotFoundException('Материал не найден');

    const warehouse = await this.prisma.warehouse.findUnique({ where: { id: dto.warehouseId } });
    if (!warehouse) throw new NotFoundException('Склад не найден');

    const batchNumber = await this.generateBatchNumber(material.code);
    const totalCost = dto.quantity * dto.purchasePrice;

    const batch = await this.prisma.materialBatch.create({
      data: {
        batchNumber,
        supplierBatch: dto.supplierBatch,
        materialId: dto.materialId,
        initialQty: dto.quantity,
        currentQty: dto.quantity,
        reserved: 0,
        available: dto.quantity,
        purchasePrice: dto.purchasePrice,
        totalCost,
        warehouseId: dto.warehouseId,
        section: dto.section,
        productionDate: dto.productionDate ? new Date(dto.productionDate) : undefined,
        expiryDate: dto.expiryDate ? new Date(dto.expiryDate) : undefined,
        movements: {
          create: {
            type: MovementType.RECEIPT,
            quantity: dto.quantity,
            reason: 'Приход сырья',
            createdBy: userId,
          },
        },
      },
      include: {
        material: true,
        warehouse: true,
      },
    });

    return batch;
  }

  // ===== WRITEOFF (Списание) =====

  async writeoff(dto: WriteoffDto, userId: string) {
    const batch = await this.prisma.materialBatch.findUnique({
      where: { id: dto.batchId },
    });

    if (!batch) throw new NotFoundException('Партия не найдена');
    if (batch.available < dto.quantity) {
      throw new BadRequestException(
        `Недостаточно доступного остатка. Доступно: ${batch.available}`,
      );
    }

    const updatedBatch = await this.prisma.materialBatch.update({
      where: { id: dto.batchId },
      data: {
        currentQty: { decrement: dto.quantity },
        available: { decrement: dto.quantity },
        status: batch.currentQty - dto.quantity <= 0 ? 'DEPLETED' : 'ACTIVE',
        movements: {
          create: {
            type: MovementType.WRITEOFF,
            quantity: dto.quantity,
            reason: dto.reason,
            notes: dto.notes,
            createdBy: userId,
          },
        },
      },
    });

    return updatedBatch;
  }

  // ===== MOVEMENTS =====

  async getMovements(query: { batchId?: string; type?: string; from?: string; to?: string }) {
    return this.prisma.stockMovement.findMany({
      where: {
        ...(query.batchId && { batchId: query.batchId }),
        ...(query.type && { type: query.type as MovementType }),
        ...(query.from && { createdAt: { gte: new Date(query.from) } }),
        ...(query.to && { createdAt: { lte: new Date(query.to) } }),
      },
      include: {
        batch: {
          include: {
            material: { select: { name: true, code: true, unit: true } },
            warehouse: { select: { name: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // ===== HELPERS =====

  private async generateBatchNumber(materialCode: string): Promise<string> {
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
    const count = await this.prisma.materialBatch.count({
      where: { batchNumber: { startsWith: `${materialCode}-${dateStr}` } },
    });
    const seq = String(count + 1).padStart(2, '0');
    return `${materialCode}-${dateStr}-${seq}`;
  }
}
