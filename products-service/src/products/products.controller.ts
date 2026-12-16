import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto, UpdateProductDto } from './products.dto';
import { InternalGuard } from '../internal.guard';
@Controller('products')
@UseGuards(InternalGuard)
export class ProductsController {
  constructor(private readonly products: ProductsService) {}
  @Get() findAll() { return this.products.findAll(); }
  @Get(':id') findOne(@Param('id') id: string) { return this.products.findOne(id); }
  @Post() create(@Body() dto: CreateProductDto) { return this.products.create(dto); }
  @Patch(':id') update(@Param('id') id: string, @Body() dto: UpdateProductDto) { return this.products.update(id, dto); }
  @Delete(':id') remove(@Param('id') id: string) { return this.products.remove(id); }
}
