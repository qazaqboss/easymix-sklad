import { IsString, IsOptional, IsArray, ValidateNested, IsNumber, Min, IsDateString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class OrderItemDto {
  @ApiProperty({ description: 'ID продукта' })
  @IsString()
  productId: string;

  @ApiPropertyOptional({ description: 'ID партии ГП (для резервирования)' })
  @IsOptional()
  @IsString()
  batchId?: string;

  @ApiProperty({ example: 1000 })
  @IsNumber()
  @Min(0.001)
  quantity: number;

  @ApiProperty({ example: 350 })
  @IsNumber()
  @Min(0)
  price: number;
}

export class CreateOrderDto {
  @ApiProperty({ description: 'ID клиента' })
  @IsString()
  clientId: string;

  @ApiPropertyOptional({ description: 'ID сделки' })
  @IsOptional()
  @IsString()
  dealId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({ type: [OrderItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];
}

export class CreateShipmentDto {
  @ApiProperty({ description: 'ID заказа' })
  @IsString()
  orderId: string;

  @ApiProperty()
  @IsDateString()
  shipmentDate: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  deliveryDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  vehicle?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  driver?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  driverPhone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}
