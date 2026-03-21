import {
  Controller, Get, Post, Patch, Body, Param, Query, UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { WarehouseService } from './warehouse.service';
import { CreateMaterialDto } from './dto/create-material.dto';
import { ReceiptDto } from './dto/receipt.dto';
import { WriteoffDto } from './dto/writeoff.dto';
import { CreateWarehouseDto } from './dto/create-warehouse.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Role } from '@prisma/client';

@ApiTags('Warehouse')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('warehouse')
export class WarehouseController {
  constructor(private readonly warehouseService: WarehouseService) {}

  // --- Materials ---

  @Get('materials')
  @ApiOperation({ summary: 'Список материалов' })
  getMaterials(
    @Query('search') search?: string,
    @Query('category') category?: string,
    @Query('active') active?: string,
  ) {
    return this.warehouseService.getMaterials({ search, category, active });
  }

  @Get('materials/:id')
  @ApiOperation({ summary: 'Получить материал с партиями' })
  getMaterial(@Param('id') id: string) {
    return this.warehouseService.getMaterial(id);
  }

  @Post('materials')
  @Roles(Role.ADMIN, Role.WAREHOUSE, Role.PRODUCTION_MANAGER)
  @ApiOperation({ summary: 'Создать материал' })
  createMaterial(@Body() dto: CreateMaterialDto, @CurrentUser('id') userId: string) {
    return this.warehouseService.createMaterial(dto, userId);
  }

  @Patch('materials/:id')
  @Roles(Role.ADMIN, Role.WAREHOUSE, Role.PRODUCTION_MANAGER)
  @ApiOperation({ summary: 'Обновить материал' })
  updateMaterial(@Param('id') id: string, @Body() dto: Partial<CreateMaterialDto>) {
    return this.warehouseService.updateMaterial(id, dto);
  }

  // --- Warehouses ---

  @Get('warehouses')
  @ApiOperation({ summary: 'Список складов' })
  getWarehouses() {
    return this.warehouseService.getWarehouses();
  }

  @Post('warehouses')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Создать склад' })
  createWarehouse(@Body() dto: CreateWarehouseDto) {
    return this.warehouseService.createWarehouse(dto);
  }

  // --- Stock ---

  @Get('stock')
  @ApiOperation({ summary: 'Остатки на складе' })
  @ApiQuery({ name: 'warehouseId', required: false })
  getStock(@Query('warehouseId') warehouseId?: string) {
    return this.warehouseService.getStock(warehouseId);
  }

  @Get('batches')
  @ApiOperation({ summary: 'Список партий сырья' })
  getBatches(
    @Query('materialId') materialId?: string,
    @Query('warehouseId') warehouseId?: string,
  ) {
    return this.warehouseService.getBatches(materialId, warehouseId);
  }

  // --- Operations ---

  @Post('receipt')
  @Roles(Role.ADMIN, Role.WAREHOUSE, Role.PRODUCTION_MANAGER)
  @ApiOperation({ summary: 'Оприходовать сырье' })
  receipt(@Body() dto: ReceiptDto, @CurrentUser('id') userId: string) {
    return this.warehouseService.receipt(dto, userId);
  }

  @Post('writeoff')
  @Roles(Role.ADMIN, Role.WAREHOUSE, Role.PRODUCTION_MANAGER)
  @ApiOperation({ summary: 'Списать сырье' })
  writeoff(@Body() dto: WriteoffDto, @CurrentUser('id') userId: string) {
    return this.warehouseService.writeoff(dto, userId);
  }

  @Get('movements')
  @ApiOperation({ summary: 'Журнал движений' })
  getMovements(
    @Query('batchId') batchId?: string,
    @Query('type') type?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.warehouseService.getMovements({ batchId, type, from, to });
  }
}
