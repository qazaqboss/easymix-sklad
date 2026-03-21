import { IsString, IsNumber, IsOptional, IsBoolean, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateMaterialDto {
  @ApiProperty({ example: 'CEM-001' })
  @IsString()
  code: string;

  @ApiProperty({ example: 'Цемент ПЦ 400' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ example: 'ПЦ 400 цементі' })
  @IsOptional()
  @IsString()
  nameKz?: string;

  @ApiProperty({ example: 'кг', description: 'Единица измерения' })
  @IsString()
  unit: string;

  @ApiProperty({ example: 'Вяжущие' })
  @IsString()
  category: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 1000, description: 'Минимальный остаток для уведомлений' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  minStock?: number;
}
