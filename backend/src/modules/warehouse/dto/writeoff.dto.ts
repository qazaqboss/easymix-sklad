import { IsString, IsNumber, IsOptional, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class WriteoffDto {
  @ApiProperty({ description: 'ID партии материала' })
  @IsString()
  batchId: string;

  @ApiProperty({ example: 100, description: 'Количество для списания' })
  @IsNumber()
  @Min(0.001)
  quantity: number;

  @ApiProperty({ example: 'Брак', description: 'Причина списания' })
  @IsString()
  reason: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}
