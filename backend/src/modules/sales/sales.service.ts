import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateOrderDto, CreateShipmentDto } from './dto/create-order.dto';
import { OrderStatus, ShipmentStatus } from '@prisma/client';

@Injectable()
export class SalesService {
  constructor(private prisma: PrismaService) {}

  // ===== ORDERS =====

  async getOrders(query: { status?: string; clientId?: string; from?: string; to?: string }) {
    return this.prisma.order.findMany({
      where: {
        ...(query.status && { status: query.status as OrderStatus }),
        ...(query.clientId && { clientId: query.clientId }),
        ...(query.from && { createdAt: { gte: new Date(query.from) } }),
        ...(query.to && { createdAt: { lte: new Date(query.to) } }),
      },
      include: {
        client: { select: { id: true, name: true, category: true } },
        creator: { select: { id: true, name: true } },
        items: {
          include: { product: { select: { name: true, code: true, unit: true } } },
        },
        _count: { select: { shipments: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getOrder(id: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        client: { include: { contacts: { where: { isPrimary: true } } } },
        deal: { select: { id: true, name: true } },
        creator: { select: { id: true, name: true } },
        items: {
          include: {
            product: true,
            batch: { select: { batchNumber: true } },
          },
        },
        shipments: { orderBy: { createdAt: 'desc' } },
      },
    });
    if (!order) throw new NotFoundException('Заказ не найден');
    return order;
  }

  async createOrder(dto: CreateOrderDto, userId: string) {
    const client = await this.prisma.client.findUnique({ where: { id: dto.clientId } });
    if (!client) throw new NotFoundException('Клиент не найден');

    const orderNumber = await this.generateOrderNumber();
    const totalAmount = dto.items.reduce((sum, item) => sum + item.quantity * item.price, 0);

    return this.prisma.order.create({
      data: {
        orderNumber,
        clientId: dto.clientId,
        dealId: dto.dealId,
        status: OrderStatus.DRAFT,
        totalAmount,
        notes: dto.notes,
        createdBy: userId,
        items: {
          create: dto.items.map((item) => ({
            productId: item.productId,
            batchId: item.batchId,
            quantity: item.quantity,
            price: item.price,
            total: item.quantity * item.price,
          })),
        },
      },
      include: {
        client: true,
        items: { include: { product: true } },
      },
    });
  }

  async updateOrderStatus(id: string, status: OrderStatus) {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) throw new NotFoundException('Заказ не найден');

    return this.prisma.order.update({
      where: { id },
      data: { status },
    });
  }

  // ===== SHIPMENTS =====

  async getShipments(query: { orderId?: string; status?: string }) {
    return this.prisma.shipment.findMany({
      where: {
        ...(query.orderId && { orderId: query.orderId }),
        ...(query.status && { status: query.status as ShipmentStatus }),
      },
      include: {
        order: {
          include: {
            client: { select: { name: true } },
            items: { include: { product: { select: { name: true } } } },
          },
        },
      },
      orderBy: { shipmentDate: 'desc' },
    });
  }

  async createShipment(dto: CreateShipmentDto) {
    const order = await this.prisma.order.findUnique({ where: { id: dto.orderId } });
    if (!order) throw new NotFoundException('Заказ не найден');

    if (![OrderStatus.CONFIRMED, OrderStatus.READY].includes(order.status)) {
      throw new BadRequestException('Заказ должен быть подтверждён или готов к отгрузке');
    }

    const shipmentNumber = await this.generateShipmentNumber();

    const shipment = await this.prisma.shipment.create({
      data: {
        shipmentNumber,
        orderId: dto.orderId,
        shipmentDate: new Date(dto.shipmentDate),
        deliveryDate: dto.deliveryDate ? new Date(dto.deliveryDate) : undefined,
        vehicle: dto.vehicle,
        driver: dto.driver,
        driverPhone: dto.driverPhone,
        notes: dto.notes,
        status: ShipmentStatus.PREPARING,
      },
    });

    // Обновляем статус заказа
    await this.prisma.order.update({
      where: { id: dto.orderId },
      data: { status: OrderStatus.SHIPPED },
    });

    return shipment;
  }

  async updateShipmentStatus(id: string, status: ShipmentStatus) {
    return this.prisma.shipment.update({ where: { id }, data: { status } });
  }

  private async generateOrderNumber(): Promise<string> {
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 7).replace(/-/g, '');
    const count = await this.prisma.order.count({
      where: { orderNumber: { startsWith: `ORD-${dateStr}` } },
    });
    return `ORD-${dateStr}-${String(count + 1).padStart(4, '0')}`;
  }

  private async generateShipmentNumber(): Promise<string> {
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
    const count = await this.prisma.shipment.count({
      where: { shipmentNumber: { startsWith: `SHP-${dateStr}` } },
    });
    return `SHP-${dateStr}-${String(count + 1).padStart(3, '0')}`;
  }
}
