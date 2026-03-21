import { Controller, Get, Post, Put, Body, Param, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { ProductionService } from './production.service';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('production')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('production')
export class ProductionController {
  constructor(private svc: ProductionService) {}
  @Get('orders') getOrders(@Query() q: any) { return this.svc.getOrders(q); }
  @Post('orders') createOrder(@Body() dto: any) { return this.svc.createOrder(dto); }
  @Get('orders/:id') getOrder(@Param('id') id: string) { return this.svc.getOrder(id); }
  @Put('orders/:id/start') startOrder(@Param('id') id: string) { return this.svc.startOrder(id); }
  @Put('orders/:id/complete') completeOrder(@Param('id') id: string, @Body() dto: any) { return this.svc.completeOrder(id, dto); }
  @Put('orders/:id/cancel') cancelOrder(@Param('id') id: string) { return this.svc.cancelOrder(id); }
  @Get('recipes') getRecipes() { return this.svc.getRecipes(); }
  @Post('recipes') createRecipe(@Body() dto: any) { return this.svc.createRecipe(dto); }
  @Get('products') getProducts() { return this.svc.getProducts(); }
  @Post('products') createProduct(@Body() dto: any) { return this.svc.createProduct(dto); }
  @Get('batches') getProductBatches(@Query() q: any) { return this.svc.getProductBatches(q); }
}
