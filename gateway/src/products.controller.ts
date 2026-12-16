import { Body, Controller, Delete, ForbiddenException, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { ProxyService } from './proxy.service';
import { AuthGuard } from './auth.guard';
const SERVICE = () => process.env.PRODUCTS_SERVICE_URL || 'http://localhost:3002';
const internal = () => ({ 'x-internal-key': process.env.INTERNAL_API_KEY || '' });
function admin(req: any) { if (req.user.role !== 'admin') throw new ForbiddenException('Admin access required'); }
@Controller('products')
export class ProductsProxyController {
  constructor(private proxy: ProxyService) {}
  @Get() list() { return this.proxy.forward(SERVICE(), '/products', 'GET', undefined, internal()); }
  @Get(':id') get(@Param('id') id: string) { return this.proxy.forward(SERVICE(), '/products/' + encodeURIComponent(id), 'GET', undefined, internal()); }
  @Post() @UseGuards(AuthGuard) create(@Body() body: any, @Req() req: any) {
    admin(req); return this.proxy.forward(SERVICE(), '/products', 'POST', body, internal());
  }
  @Patch(':id') @UseGuards(AuthGuard) update(@Param('id') id: string, @Body() body: any, @Req() req: any) {
    admin(req); return this.proxy.forward(SERVICE(), '/products/' + encodeURIComponent(id), 'PATCH', body, internal());
  }
  @Delete(':id') @UseGuards(AuthGuard) remove(@Param('id') id: string, @Req() req: any) {
    admin(req); return this.proxy.forward(SERVICE(), '/products/' + encodeURIComponent(id), 'DELETE', undefined, internal());
  }
}
@Controller('orders')
@UseGuards(AuthGuard)
export class OrdersProxyController {
  constructor(private proxy: ProxyService) {}
  h(req: any) { return { ...internal(), 'x-user-id': req.user.id, 'x-user-role': req.user.role }; }
  @Get() list(@Req() req: any) { return this.proxy.forward(SERVICE(), '/orders', 'GET', undefined, this.h(req)); }
  @Post() create(@Body() body: any, @Req() req: any) { return this.proxy.forward(SERVICE(), '/orders', 'POST', body, this.h(req)); }
  @Patch(':id') @UseGuards(AuthGuard) update(@Param('id') id: string, @Body() body: any, @Req() req: any) {
    admin(req); return this.proxy.forward(SERVICE(), '/orders/' + encodeURIComponent(id), 'PATCH', body, this.h(req));
  }
}
