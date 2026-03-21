import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { SalesService } from './sales.service';
import { CreateOrderDto, CreateShipmentDto } from './dto/create-order.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { OrderStatus, ShipmentStatus, Role } from '@prisma/client';

@ApiTags('Sales')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('sales')
export class SalesController {
  constructor(private readonly salesService: SalesService) {}

  @Get('orders')
  @ApiOperation({ summary: 'Список заказов' })
  getOrders(
    @Query('status') status?: string,
    @Query('clientId') clientId?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.salesService.getOrders({ status, clientId, from, to });
  }

  @Get('orders/:id')
  @ApiOperation({ summary: 'Заказ с деталями' })
  getOrder(@Param('id') id: string) {
    return this.salesService.getOrder(id);
  }

  @Post('orders')
  @Roles(Role.ADMIN, Role.SALES_MANAGER)
  @ApiOperation({ summary: 'Создать заказ' })
  createOrder(@Body() dto: CreateOrderDto, @CurrentUser('id') userId: string) {
    return this.salesService.createOrder(dto, userId);
  }

  @Patch('orders/:id/status')
  @Roles(Role.ADMIN, Role.SALES_MANAGER)
  @ApiOperation({ summary: 'Изменить статус заказа' })
  updateOrderStatus(@Param('id') id: string, @Body('status') status: OrderStatus) {
    return this.salesService.updateOrderStatus(id, status);
  }

  @Get('shipments')
  @ApiOperation({ summary: 'Список отгрузок' })
  getShipments(@Query('orderId') orderId?: string, @Query('status') status?: string) {
    return this.salesService.getShipments({ orderId, status });
  }

  @Post('shipments')
  @Roles(Role.ADMIN, Role.SALES_MANAGER, Role.WAREHOUSE)
  @ApiOperation({ summary: 'Создать отгрузку' })
  createShipment(@Body() dto: CreateShipmentDto) {
    return this.salesService.createShipment(dto);
  }

  @Patch('shipments/:id/status')
  @Roles(Role.ADMIN, Role.SALES_MANAGER, Role.WAREHOUSE)
  @ApiOperation({ summary: 'Изменить статус отгрузки' })
  updateShipmentStatus(@Param('id') id: string, @Body('status') status: ShipmentStatus) {
    return this.salesService.updateShipmentStatus(id, status);
  }
}
