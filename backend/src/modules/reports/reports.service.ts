import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async getStockReport(warehouseId?: string) {
    const batches = await this.prisma.materialBatch.findMany({
      where: {
        status: 'ACTIVE',
        ...(warehouseId && { warehouseId }),
      },
      include: {
        material: true,
        warehouse: { select: { name: true } },
      },
      orderBy: [{ material: { category: 'asc' } }, { material: { name: 'asc' } }],
    });

    // Суммируем по материалам
    const summary = batches.reduce((acc, b) => {
      if (!acc[b.materialId]) {
        acc[b.materialId] = {
          material: b.material,
          totalQty: 0,
          totalReserved: 0,
          totalAvailable: 0,
          totalValue: 0,
          isCritical: false,
        };
      }
      acc[b.materialId].totalQty += b.currentQty;
      acc[b.materialId].totalReserved += b.reserved;
      acc[b.materialId].totalAvailable += b.available;
      acc[b.materialId].totalValue += b.currentQty * b.purchasePrice;
      acc[b.materialId].isCritical =
        b.material.minStock !== null && acc[b.materialId].totalAvailable < (b.material.minStock ?? 0);
      return acc;
    }, {} as Record<string, any>);

    return Object.values(summary);
  }

  async getProductionReport(from?: string, to?: string, status?: string) {
    const orders = await this.prisma.productionOrder.findMany({
      where: {
        ...(status && { status: status as any }),
        ...(from && { createdAt: { gte: new Date(from) } }),
        ...(to && { createdAt: { lte: new Date(to) } }),
      },
      include: {
        product: { select: { name: true, code: true, unit: true } },
        recipe: { select: { name: true, version: true } },
        batch: { select: { batchNumber: true, currentQty: true, costPrice: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return orders.map((o) => ({
      ...o,
      variance: o.actualQty ? o.actualQty - o.plannedQty : null,
      variancePct: o.actualQty ? ((o.actualQty - o.plannedQty) / o.plannedQty) * 100 : null,
    }));
  }

  async getSalesReport(from?: string, to?: string, clientId?: string) {
    const orders = await this.prisma.order.findMany({
      where: {
        status: { notIn: ['DRAFT', 'CANCELLED'] as any[] },
        ...(clientId && { clientId }),
        ...(from && { createdAt: { gte: new Date(from) } }),
        ...(to && { createdAt: { lte: new Date(to) } }),
      },
      include: {
        client: { select: { id: true, name: true, category: true } },
        items: {
          include: { product: { select: { name: true, code: true } } },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const totalAmount = orders.reduce((s, o) => s + o.totalAmount, 0);
    const byClient = orders.reduce((acc, o) => {
      const key = o.clientId;
      if (!acc[key]) acc[key] = { client: o.client, total: 0, count: 0 };
      acc[key].total += o.totalAmount;
      acc[key].count++;
      return acc;
    }, {} as Record<string, any>);

    const byProduct = await this.prisma.orderItem.groupBy({
      by: ['productId'],
      where: {
        order: {
          status: { notIn: ['DRAFT', 'CANCELLED'] as any[] },
          ...(from && { createdAt: { gte: new Date(from) } }),
          ...(to && { createdAt: { lte: new Date(to) } }),
        },
      },
      _sum: { quantity: true, total: true },
      _count: true,
    });

    return {
      totalAmount,
      orderCount: orders.length,
      orders,
      byClient: Object.values(byClient),
      byProduct,
    };
  }

  async getBatchTraceability(batchId: string) {
    const batch = await this.prisma.productBatch.findUnique({
      where: { id: batchId },
      include: {
        product: true,
        productionOrder: {
          include: {
            recipe: { include: { components: { include: { material: true } } } },
          },
        },
        components: {
          include: {
            materialBatch: {
              include: { material: true, warehouse: true },
            },
          },
        },
      },
    });

    return batch;
  }

  async getDashboard() {
    const [
      totalClients,
      activeDeals,
      pendingOrders,
      lowStockMaterials,
      recentOrders,
      productionInProgress,
    ] = await Promise.all([
      this.prisma.client.count({ where: { isActive: true } }),
      this.prisma.deal.count({ where: { stage: { notIn: ['WON', 'LOST'] as any[] } } }),
      this.prisma.order.count({ where: { status: { notIn: ['COMPLETED', 'CANCELLED'] as any[] } } }),
      this.prisma.material.count({
        where: {
          minStock: { not: null },
          batches: {
            none: { status: 'ACTIVE', available: { gt: 0 } },
          },
        },
      }),
      this.prisma.order.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { client: { select: { name: true } } },
      }),
      this.prisma.productionOrder.count({ where: { status: 'IN_PROGRESS' } }),
    ]);

    return {
      stats: {
        totalClients,
        activeDeals,
        pendingOrders,
        lowStockMaterials,
        productionInProgress,
      },
      recentOrders,
    };
  }
}
