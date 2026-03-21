import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('Reports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Данные для Dashboard' })
  getDashboard() {
    return this.reportsService.getDashboard();
  }

  @Get('stock')
  @ApiOperation({ summary: 'Отчёт: Остатки на складе' })
  getStockReport(@Query('warehouseId') warehouseId?: string) {
    return this.reportsService.getStockReport(warehouseId);
  }

  @Get('production')
  @ApiOperation({ summary: 'Отчёт: Производство (план-факт)' })
  getProductionReport(
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('status') status?: string,
  ) {
    return this.reportsService.getProductionReport(from, to, status);
  }

  @Get('sales')
  @ApiOperation({ summary: 'Отчёт: Продажи' })
  getSalesReport(
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('clientId') clientId?: string,
  ) {
    return this.reportsService.getSalesReport(from, to, clientId);
  }

  @Get('traceability/:batchId')
  @ApiOperation({ summary: 'Трассировка партии ГП' })
  getBatchTraceability(@Param('batchId') batchId: string) {
    return this.reportsService.getBatchTraceability(batchId);
  }
}
