import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  async getOrders(q: any) {
    const where: any = {};
    if (q.status) where.status = q.status;
    if (q.clientId) where.clientId = q.clientId;
    return this.prisma.order.findMany({ where, include: { client: { select: { id: true, name: true } }, items: { include: { product: true } } }, orderBy: { createdAt: 'desc' } });
  }

  async createOrder(dto: any, userId: string) {
    const count = await this.prisma.order.count();
    const number = `ORD-${new Date().getFullYear()}${String(new Date().getMonth()+1).padStart(2,'0')}-${String(count+1).padStart(4,'0')}`;
    const { items, ...data } = dto;
    const totalAmount = items.reduce((s: number, i: any) => s + i.total, 0);
    return this.prisma.order.create({ data: { ...data, number, totalAmount, createdBy: userId, items: { create: items } }, include: { client: { select: { id: true, name: true } }, items: { include: { product: true } } } });
  }

  async getOrder(id: string) {
    const order = await this.prisma.order.findUnique({ where: { id }, include: { client: { include: { contacts: true } }, items: { include: { product: true } }, shipments: true } });
    if (!order) throw new NotFoundException('Заказ не найден');
    return order;
  }

  async updateStatus(id: string, status: string) {
    return this.prisma.order.update({ where: { id }, data: { status: status as any } });
  }

  async createShipment(orderId: string, dto: any) {
    await this.prisma.order.update({ where: { id: orderId }, data: { status: 'SHIPPED' } });
    return this.prisma.shipment.create({ data: { ...dto, orderId } });
  }
}
