import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getStats() {
    const [clients, deals, orders, productions, notifications] = await Promise.all([
      this.prisma.client.count({ where: { isActive: true } }),
      this.prisma.deal.count({ where: { stage: { notIn: ['WON','LOST'] } } }),
      this.prisma.order.count({ where: { status: { notIn: ['COMPLETED','CANCELLED'] } } }),
      this.prisma.productionOrder.count({ where: { status: { in: ['PLANNED','IN_PROGRESS'] } } }),
      this.prisma.notification.count({ where: { isRead: false } }),
    ]);

    const recentDeals = await this.prisma.deal.findMany({
      take: 5, orderBy: { createdAt: 'desc' },
      include: { client: { select: { name: true } } }
    });

    const recentOrders = await this.prisma.order.findMany({
      take: 5, orderBy: { createdAt: 'desc' },
      include: { client: { select: { name: true } } }
    });

    const lowStock = await this.prisma.materialBatch.groupBy({
      by: ['materialId'],
      _sum: { quantity: true, reserved: true },
      having: { quantity: { _sum: { lt: 100 } } }
    });

    return { clients, deals, orders, productions, notifications, recentDeals, recentOrders, lowStockCount: lowStock.length };
  }
}
