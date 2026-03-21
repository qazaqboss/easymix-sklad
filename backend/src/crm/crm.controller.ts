import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { CrmService } from './crm.service';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('crm')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('crm')
export class CrmController {
  constructor(private svc: CrmService) {}

  @Get('clients') getClients(@Query() q: any) { return this.svc.getClients(q); }
  @Post('clients') createClient(@Body() dto: any) { return this.svc.createClient(dto); }
  @Get('clients/:id') getClient(@Param('id') id: string) { return this.svc.getClient(id); }
  @Put('clients/:id') updateClient(@Param('id') id: string, @Body() dto: any) { return this.svc.updateClient(id, dto); }
  @Delete('clients/:id') deleteClient(@Param('id') id: string) { return this.svc.deleteClient(id); }

  @Get('deals') getDeals(@Query() q: any) { return this.svc.getDeals(q); }
  @Post('deals') createDeal(@Body() dto: any) { return this.svc.createDeal(dto); }
  @Get('deals/:id') getDeal(@Param('id') id: string) { return this.svc.getDeal(id); }
  @Put('deals/:id') updateDeal(@Param('id') id: string, @Body() dto: any) { return this.svc.updateDeal(id, dto); }
  @Delete('deals/:id') deleteDeal(@Param('id') id: string) { return this.svc.deleteDeal(id); }
  @Post('deals/:id/interactions') addInteraction(@Param('id') id: string, @Body() dto: any) { return this.svc.addInteraction(id, dto); }
  @Get('kanban') getKanban() { return this.svc.getKanban(); }
}
