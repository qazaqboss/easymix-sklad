import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateClientDto } from './dto/create-client.dto';
import { CreateDealDto, UpdateDealStageDto } from './dto/create-deal.dto';
import { DealStage } from '@prisma/client';

@Injectable()
export class CrmService {
  constructor(private prisma: PrismaService) {}

  // ===== CLIENTS =====

  async getClients(query: { search?: string; category?: string }) {
    return this.prisma.client.findMany({
      where: {
        isActive: true,
        ...(query.search && {
          OR: [
            { name: { contains: query.search, mode: 'insensitive' } },
            { bin: { contains: query.search, mode: 'insensitive' } },
            { phone: { contains: query.search, mode: 'insensitive' } },
          ],
        }),
        ...(query.category && { category: query.category as any }),
      },
      include: {
        contacts: { where: { isPrimary: true } },
        _count: { select: { deals: true, orders: true } },
      },
      orderBy: { name: 'asc' },
    });
  }

  async getClient(id: string) {
    const client = await this.prisma.client.findUnique({
      where: { id },
      include: {
        contacts: { orderBy: { isPrimary: 'desc' } },
        deals: {
          orderBy: { createdAt: 'desc' },
          include: { manager: { select: { name: true } } },
        },
        orders: {
          orderBy: { createdAt: 'desc' },
          select: { id: true, orderNumber: true, status: true, totalAmount: true, createdAt: true },
        },
        interactions: {
          orderBy: { interactionDate: 'desc' },
          take: 20,
        },
      },
    });
    if (!client) throw new NotFoundException('Клиент не найден');
    return client;
  }

  async createClient(dto: CreateClientDto) {
    const { contacts, ...data } = dto;
    return this.prisma.client.create({
      data: {
        ...data,
        ...(contacts && {
          contacts: { create: contacts },
        }),
      },
      include: { contacts: true },
    });
  }

  async updateClient(id: string, dto: Partial<CreateClientDto>) {
    const { contacts, ...data } = dto;
    await this.prisma.client.findUniqueOrThrow({ where: { id } });
    return this.prisma.client.update({
      where: { id },
      data,
      include: { contacts: true },
    });
  }

  async addInteraction(
    clientId: string,
    data: { type: string; subject: string; description?: string },
    userId: string,
  ) {
    return this.prisma.clientInteraction.create({
      data: {
        clientId,
        type: data.type as any,
        subject: data.subject,
        description: data.description,
        createdBy: userId,
      },
    });
  }

  // ===== DEALS =====

  async getDeals(query: { stage?: string; assignedTo?: string; clientId?: string }) {
    return this.prisma.deal.findMany({
      where: {
        ...(query.stage && { stage: query.stage as DealStage }),
        ...(query.assignedTo && { assignedTo: query.assignedTo }),
        ...(query.clientId && { clientId: query.clientId }),
      },
      include: {
        client: { select: { id: true, name: true, category: true } },
        manager: { select: { id: true, name: true } },
        _count: { select: { tasks: true } },
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async getDealsByStage() {
    const deals = await this.prisma.deal.findMany({
      include: {
        client: { select: { id: true, name: true } },
        manager: { select: { id: true, name: true } },
      },
      orderBy: { updatedAt: 'desc' },
    });

    const stages = Object.values(DealStage);
    return stages.reduce((acc, stage) => {
      acc[stage] = deals.filter((d) => d.stage === stage);
      return acc;
    }, {} as Record<DealStage, typeof deals>);
  }

  async getDeal(id: string) {
    const deal = await this.prisma.deal.findUnique({
      where: { id },
      include: {
        client: { include: { contacts: true } },
        manager: { select: { id: true, name: true } },
        tasks: {
          include: { assignee: { select: { name: true } } },
          orderBy: { dueDate: 'asc' },
        },
        orders: {
          select: { id: true, orderNumber: true, status: true, totalAmount: true },
        },
      },
    });
    if (!deal) throw new NotFoundException('Сделка не найдена');
    return deal;
  }

  async createDeal(dto: CreateDealDto) {
    return this.prisma.deal.create({
      data: {
        clientId: dto.clientId,
        name: dto.name,
        amount: dto.amount,
        stage: dto.stage ?? DealStage.LEAD,
        probability: dto.probability,
        source: dto.source,
        notes: dto.notes,
        assignedTo: dto.assignedTo,
        expectedCloseDate: dto.expectedCloseDate ? new Date(dto.expectedCloseDate) : undefined,
      },
      include: {
        client: { select: { name: true } },
        manager: { select: { name: true } },
      },
    });
  }

  async updateDealStage(id: string, dto: UpdateDealStageDto) {
    await this.prisma.deal.findUniqueOrThrow({ where: { id } });
    return this.prisma.deal.update({
      where: { id },
      data: {
        stage: dto.stage,
        ...(dto.probability !== undefined && { probability: dto.probability }),
        ...([DealStage.WON, DealStage.LOST].includes(dto.stage) && {
          actualCloseDate: new Date(),
        }),
      },
    });
  }

  async updateDeal(id: string, dto: Partial<CreateDealDto>) {
    await this.prisma.deal.findUniqueOrThrow({ where: { id } });
    return this.prisma.deal.update({ where: { id }, data: dto as any });
  }

  // ===== TASKS =====

  async getTasks(query: { assignedTo?: string; dealId?: string; status?: string }) {
    return this.prisma.task.findMany({
      where: {
        ...(query.assignedTo && { assignedTo: query.assignedTo }),
        ...(query.dealId && { dealId: query.dealId }),
        ...(query.status && { status: query.status as any }),
      },
      include: {
        assignee: { select: { id: true, name: true } },
        deal: { select: { id: true, name: true } },
      },
      orderBy: { dueDate: 'asc' },
    });
  }

  async createTask(data: {
    title: string;
    description?: string;
    assignedTo: string;
    createdBy: string;
    dealId?: string;
    dueDate?: string;
    priority?: string;
  }) {
    return this.prisma.task.create({
      data: {
        title: data.title,
        description: data.description,
        assignedTo: data.assignedTo,
        createdBy: data.createdBy,
        dealId: data.dealId,
        dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
        priority: data.priority as any,
      },
    });
  }
}
