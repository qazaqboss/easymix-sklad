import { IsString, IsNumber, IsOptional, IsDateString, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ReceiptDto {
  @ApiProperty({ description: 'ID материала' })
  @IsString()
  materialId: string;

  @ApiPropertyOptional({ description: 'Номер партии поставщика' })
  @IsOptional()
  @IsString()
  supplierBatch?: string;

  @ApiProperty({ example: 5000, description: 'Количество' })
  @IsNumber()
  @Min(0.001)
  quantity: number;

  @ApiProperty({ example: 45.5, description: 'Цена закупки за единицу' })
  @IsNumber()
  @Min(0)
  purchasePrice: number;

  @ApiProperty({ description: 'ID склада' })
  @IsString()
  warehouseId: string;

  @ApiPropertyOptional({ description: 'Секция склада' })
  @IsOptional()
  @IsString()
  section?: string;

  @ApiPropertyOptional({ description: 'Дата производства' })
  @IsOptional()
  @IsDateString()
  productionDate?: string;

  @ApiPropertyOptional({ description: 'Срок годности' })
  @IsOptional()
  @IsDateString()
  expiryDate?: string;
}
