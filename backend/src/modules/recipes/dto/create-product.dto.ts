import { IsString, IsNumber, IsOptional, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProductDto {
  @ApiProperty({ example: 'TORK-300' })
  @IsString()
  code: string;

  @ApiProperty({ example: 'Штукатурка Тиролит 300' })
  @IsString()
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  nameKz?: string;

  @ApiProperty({ example: 'Штукатурные смеси' })
  @IsString()
  category: string;

  @ApiProperty({ example: 'кг' })
  @IsString()
  unit: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 350, description: 'Розничная цена за единицу' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number;
}
