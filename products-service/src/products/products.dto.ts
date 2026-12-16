import { PartialType } from '@nestjs/mapped-types';
import { IsBoolean, IsIn, IsInt, IsNumber, IsOptional, IsString, Matches, Max, MaxLength, Min, MinLength } from 'class-validator';
import { CATEGORIES } from './product.schema';
export class CreateProductDto {
  @IsString() @MinLength(2) @MaxLength(100) name: string;
  @IsIn(CATEGORIES) category: string;
  @IsNumber({ maxDecimalPlaces: 2 }) @Min(0) @Max(1000000) price: number;
  @IsInt() @Min(0) @Max(1000000) stock: number;
  @IsString() @MinLength(1) @MaxLength(40) size: string;
  @IsString() @MinLength(5) @MaxLength(2000) description: string;
  @IsOptional() @IsString() @MaxLength(1000) @Matches(/^(?:https?:\/\/[^\s]+|\/images\/[a-zA-Z0-9._-]+|)$/) imageUrl?: string;
  @IsOptional() @IsBoolean() featured?: boolean;
}
export class UpdateProductDto extends PartialType(CreateProductDto) {}
