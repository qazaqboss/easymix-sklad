import { IsString, IsNumber, IsOptional, IsArray, ValidateNested, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class RecipeComponentDto {
  @ApiProperty({ description: 'ID материала' })
  @IsString()
  materialId: string;

  @ApiProperty({ example: 500, description: 'Норма расхода на выход' })
  @IsNumber()
  @Min(0.001)
  quantity: number;

  @ApiPropertyOptional({ example: 2, description: 'Допуск +/- %' })
  @IsOptional()
  @IsNumber()
  tolerance?: number;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsNumber()
  sortOrder?: number;
}

export class CreateRecipeDto {
  @ApiProperty({ description: 'ID продукта' })
  @IsString()
  productId: string;

  @ApiProperty({ example: 'Штукатурка Тиролит 20кг v1' })
  @IsString()
  name: string;

  @ApiProperty({ example: 1000, description: 'Выход готовой продукции (кг)' })
  @IsNumber()
  @Min(0.001)
  outputQty: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({ type: [RecipeComponentDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RecipeComponentDto)
  components: RecipeComponentDto[];
}
