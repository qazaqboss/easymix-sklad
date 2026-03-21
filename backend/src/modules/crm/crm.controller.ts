import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { CrmService } from './crm.service';
import { CreateClientDto } from './dto/create-client.dto';
import { CreateDealDto, UpdateDealStageDto } from './dto/create-deal.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('CRM')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('crm')
export class CrmController {
  constructor(private readonly crmService: CrmService) {}

  // --- Clients ---

  @Get('clients')
  @ApiOperation({ summary: 'Список клиентов' })
  getClients(@Query('search') search?: string, @Query('category') category?: string) {
    return this.crmService.getClients({ search, category });
  }

  @Get('clients/:id')
  @ApiOperation({ summary: 'Карточка клиента' })
  getClient(@Param('id') id: string) {
    return this.crmService.getClient(id);
  }

  @Post('clients')
  @ApiOperation({ summary: 'Создать клиента' })
  createClient(@Body() dto: CreateClientDto) {
    return this.crmService.createClient(dto);
  }

  @Patch('clients/:id')
  @ApiOperation({ summary: 'Обновить клиента' })
  updateClient(@Param('id') id: string, @Body() dto: Partial<CreateClientDto>) {
    return this.crmService.updateClient(id, dto);
  }

  @Post('clients/:id/interactions')
  @ApiOperation({ summary: 'Добавить взаимодействие с клиентом' })
  addInteraction(
    @Param('id') clientId: string,
    @Body() data: { type: string; subject: string; description?: string },
    @CurrentUser('id') userId: string,
  ) {
    return this.crmService.addInteraction(clientId, data, userId);
  }

  // --- Deals ---

  @Get('deals')
  @ApiOperation({ summary: 'Список сделок' })
  getDeals(
    @Query('stage') stage?: string,
    @Query('assignedTo') assignedTo?: string,
    @Query('clientId') clientId?: string,
  ) {
    return this.crmService.getDeals({ stage, assignedTo, clientId });
  }

  @Get('deals/kanban')
  @ApiOperation({ summary: 'Сделки по этапам (Kanban)' })
  getDealsByStage() {
    return this.crmService.getDealsByStage();
  }

  @Get('deals/:id')
  @ApiOperation({ summary: 'Карточка сделки' })
  getDeal(@Param('id') id: string) {
    return this.crmService.getDeal(id);
  }

  @Post('deals')
  @ApiOperation({ summary: 'Создать сделку' })
  createDeal(@Body() dto: CreateDealDto) {
    return this.crmService.createDeal(dto);
  }

  @Patch('deals/:id')
  @ApiOperation({ summary: 'Обновить сделку' })
  updateDeal(@Param('id') id: string, @Body() dto: Partial<CreateDealDto>) {
    return this.crmService.updateDeal(id, dto);
  }

  @Patch('deals/:id/stage')
  @ApiOperation({ summary: 'Изменить этап сделки' })
  updateDealStage(@Param('id') id: string, @Body() dto: UpdateDealStageDto) {
    return this.crmService.updateDealStage(id, dto);
  }

  // --- Tasks ---

  @Get('tasks')
  @ApiOperation({ summary: 'Список задач' })
  getTasks(
    @Query('assignedTo') assignedTo?: string,
    @Query('dealId') dealId?: string,
    @Query('status') status?: string,
  ) {
    return this.crmService.getTasks({ assignedTo, dealId, status });
  }

  @Post('tasks')
  @ApiOperation({ summary: 'Создать задачу' })
  createTask(
    @Body() data: any,
    @CurrentUser('id') userId: string,
  ) {
    return this.crmService.createTask({ ...data, createdBy: userId });
  }
}
