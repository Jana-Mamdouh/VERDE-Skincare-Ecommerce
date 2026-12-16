import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayMinSize, IsArray, IsIn, IsInt, IsMongoId, IsString, Matches, Max, MaxLength, Min, MinLength, ValidateNested } from 'class-validator';
import { STATUSES } from './order.schema';
class OrderItemDto {
  @IsMongoId() productId: string;
  @IsInt() @Min(1) @Max(20) quantity: number;
}
export class CreateOrderDto {
  @IsString() @MinLength(2) @MaxLength(100) customerName: string;
  @IsString() @Matches(/^[+\d][\d ()-]{6,24}$/) phone: string;
  @IsString() @MinLength(10) @MaxLength(500) address: string;
  @IsArray() @ArrayMinSize(1) @ArrayMaxSize(30) @ValidateNested({each:true}) @Type(() => OrderItemDto) items: OrderItemDto[];
}
export class UpdateOrderDto {
  @IsIn(STATUSES) status: typeof STATUSES[number];
}
