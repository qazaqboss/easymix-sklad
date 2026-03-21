import { Controller, Get, Post, Put, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { OrdersService } from './orders.service';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('orders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('orders')
export class OrdersController {
  constructor(private svc: OrdersService) {}
  @Get() getOrders(@Query() q: any) { return this.svc.getOrders(q); }
  @Post() createOrder(@Body() dto: any, @Request() req: any) { return this.svc.createOrder(dto, req.user.sub); }
  @Get(':id') getOrder(@Param('id') id: string) { return this.svc.getOrder(id); }
  @Put(':id/status') updateStatus(@Param('id') id: string, @Body() dto: any) { return this.svc.updateStatus(id, dto.status); }
  @Post(':id/shipment') createShipment(@Param('id') id: string, @Body() dto: any) { return this.svc.createShipment(id, dto); }
}
