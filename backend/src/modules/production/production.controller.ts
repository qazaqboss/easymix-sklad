import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ProductionService } from './production.service';
import { CreateProductionOrderDto, CompleteProductionOrderDto } from './dto/create-production-order.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Role } from '@prisma/client';

@ApiTags('Production')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('production')
export class ProductionController {
  constructor(private readonly productionService: ProductionService) {}

  @Get('orders')
  @ApiOperation({ summary: 'Список производственных заданий' })
  getOrders(@Query('status') status?: string, @Query('productId') productId?: string) {
    return this.productionService.getOrders({ status, productId });
  }

  @Get('orders/:id')
  @ApiOperation({ summary: 'Получить задание с деталями' })
  getOrder(@Param('id') id: string) {
    return this.productionService.getOrder(id);
  }

  @Post('orders')
  @Roles(Role.ADMIN, Role.PRODUCTION_MANAGER)
  @ApiOperation({ summary: 'Создать производственное задание' })
  createOrder(@Body() dto: CreateProductionOrderDto, @CurrentUser('id') userId: string) {
    return this.productionService.createOrder(dto, userId);
  }

  @Post('orders/:id/start')
  @Roles(Role.ADMIN, Role.PRODUCTION_MANAGER)
  @ApiOperation({ summary: 'Запустить производство' })
  startOrder(@Param('id') id: string) {
    return this.productionService.startOrder(id);
  }

  @Post('orders/:id/complete')
  @Roles(Role.ADMIN, Role.PRODUCTION_MANAGER)
  @ApiOperation({ summary: 'Завершить производство' })
  completeOrder(
    @Param('id') id: string,
    @Body() dto: CompleteProductionOrderDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.productionService.completeOrder(id, dto, userId);
  }

  @Post('orders/:id/cancel')
  @Roles(Role.ADMIN, Role.PRODUCTION_MANAGER)
  @ApiOperation({ summary: 'Отменить задание' })
  cancelOrder(@Param('id') id: string) {
    return this.productionService.cancelOrder(id);
  }

  @Get('batches')
  @ApiOperation({ summary: 'Партии готовой продукции' })
  getProductBatches(@Query('productId') productId?: string) {
    return this.productionService.getProductBatches(productId);
  }
}
