import { Controller, Get, Post, Put, Body, Param, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { WarehouseService } from './warehouse.service';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('warehouse')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('warehouse')
export class WarehouseController {
  constructor(private svc: WarehouseService) {}
  @Get('materials') getMaterials(@Query() q: any) { return this.svc.getMaterials(q); }
  @Post('materials') createMaterial(@Body() dto: any) { return this.svc.createMaterial(dto); }
  @Get('stock') getStock(@Query() q: any) { return this.svc.getStock(q); }
  @Post('batches') addBatch(@Body() dto: any) { return this.svc.addBatch(dto); }
  @Get('batches') getBatches(@Query() q: any) { return this.svc.getBatches(q); }
  @Post('write-off') writeOff(@Body() dto: any) { return this.svc.writeOff(dto); }
  @Get('movements') getMovements(@Query() q: any) { return this.svc.getMovements(q); }
  @Get('low-stock') getLowStock() { return this.svc.getLowStock(); }
  @Get('warehouses') getWarehouses() { return this.svc.getWarehouses(); }
  @Post('warehouses') createWarehouse(@Body() dto: any) { return this.svc.createWarehouse(dto); }
}
