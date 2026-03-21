import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CrmService {
  constructor(private prisma: PrismaService) {}

  async getClients(q: any) {
    const where: any = { isActive: true };
    if (q.search) where.name = { contains: q.search, mode: 'insensitive' };
    if (q.category) where.category = q.category;
    return this.prisma.client.findMany({ where, include: { contacts: true, _count: { select: { deals: true, orders: true } } }, orderBy: { name: 'asc' } });
  }

  async createClient(dto: any) {
    return this.prisma.client.create({ data: dto });
  }

  async getClient(id: string) {
    const client = await this.prisma.client.findUnique({ where: { id }, include: { contacts: true, deals: { orderBy: { createdAt: 'desc' }, take: 10 }, orders: { orderBy: { createdAt: 'desc' }, take: 10 } } });
    if (!client) throw new NotFoundException('Клиент не найден');
    return client;
  }

  async updateClient(id: string, dto: any) {
    return this.prisma.client.update({ where: { id }, data: dto });
  }

  async deleteClient(id: string) {
    return this.prisma.client.update({ where: { id }, data: { isActive: false } });
  }

  async getDeals(q: any) {
    const where: any = {};
    if (q.stage) where.stage = q.stage;
    if (q.clientId) where.clientId = q.clientId;
    return this.prisma.deal.findMany({ where, include: { client: { select: { id: true, name: true } }, interactions: { orderBy: { createdAt: 'desc' }, take: 3 } }, orderBy: { updatedAt: 'desc' } });
  }

  async createDeal(dto: any) {
    return this.prisma.deal.create({ data: dto, include: { client: { select: { id: true, name: true } } } });
  }

  async getDeal(id: string) {
    const deal = await this.prisma.deal.findUnique({ where: { id }, include: { client: { include: { contacts: true } }, interactions: { orderBy: { createdAt: 'desc' } } } });
    if (!deal) throw new NotFoundException('Сделка не найдена');
    return deal;
  }

  async updateDeal(id: string, dto: any) {
    return this.prisma.deal.update({ where: { id }, data: dto, include: { client: { select: { id: true, name: true } } } });
  }

  async deleteDeal(id: string) {
    return this.prisma.deal.delete({ where: { id } });
  }

  async addInteraction(dealId: string, dto: any) {
    return this.prisma.interaction.create({ data: { ...dto, dealId } });
  }

  async getKanban() {
    const stages = ['LEAD','CONTACT','PROPOSAL','NEGOTIATION','WON','LOST'];
    const result: any = {};
    for (const stage of stages) {
      const deals = await this.prisma.deal.findMany({ where: { stage: stage as any }, include: { client: { select: { name: true } } }, orderBy: { updatedAt: 'desc' } });
      result[stage] = { deals, count: deals.length, total: deals.reduce((s,d) => s + (d.amount||0), 0) };
    }
    return result;
  }
}
