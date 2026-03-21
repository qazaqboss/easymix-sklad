import { IsString, IsNumber, IsOptional, IsDateString, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProductionOrderDto {
  @ApiProperty({ description: 'ID продукта' })
  @IsString()
  productId: string;

  @ApiProperty({ description: 'ID рецептуры' })
  @IsString()
  recipeId: string;

  @ApiProperty({ example: 5000, description: 'Плановое количество (кг)' })
  @IsNumber()
  @Min(0.001)
  plannedQty: number;

  @ApiPropertyOptional({ description: 'Плановая дата начала' })
  @IsOptional()
  @IsDateString()
  plannedStartDate?: string;

  @ApiPropertyOptional({ description: 'Плановая дата окончания' })
  @IsOptional()
  @IsDateString()
  plannedEndDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}

export class CompleteProductionOrderDto {
  @ApiProperty({ example: 4950, description: 'Фактическое количество произведенного (кг)' })
  @IsNumber()
  @Min(0.001)
  actualQty: number;

  @ApiProperty({ description: 'ID склада для оприходования ГП' })
  @IsString()
  warehouseId: string;

  @ApiPropertyOptional({ description: 'Срок годности готовой продукции' })
  @IsOptional()
  @IsDateString()
  expiryDate?: string;
}
