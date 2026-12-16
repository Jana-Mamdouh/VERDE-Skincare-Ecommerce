import { Body, Controller, Get, Headers, Param, Patch, Post, UnauthorizedException, UseGuards } from '@nestjs/common';
import { InternalGuard } from '../internal.guard';
import { OrdersService } from './orders.service';
import { CreateOrderDto, UpdateOrderDto } from './orders.dto';
@Controller('orders')
@UseGuards(InternalGuard)
export class OrdersController {
  constructor(private orders: OrdersService) {}
  @Post() create(@Body() dto: CreateOrderDto, @Headers('x-user-id') id: string) {
    if (!id) throw new UnauthorizedException();
    return this.orders.create(dto, id);
  }
  @Get() list(@Headers('x-user-id') id: string, @Headers('x-user-role') role: string) {
    if (!id) throw new UnauthorizedException();
    return this.orders.list(id, role === 'admin');
  }
  @Patch(':id') update(@Param('id') id: string, @Body() dto: UpdateOrderDto, @Headers('x-user-role') role: string) {
    if (role !== 'admin') throw new UnauthorizedException();
    return this.orders.update(id, dto);
  }
}
