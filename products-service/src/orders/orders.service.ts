import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';
import { Product, ProductDocument } from '../products/product.schema';
import { Order, OrderDocument } from './order.schema';
import { CreateOrderDto, UpdateOrderDto } from './orders.dto';
@Injectable()
export class OrdersService {
  constructor(@InjectModel(Order.name) private orders: Model<OrderDocument>, @InjectModel(Product.name) private products: Model<ProductDocument>) {}
  async create(dto: CreateOrderDto, customerId: string) {
    const quantities = new Map<string, number>();
    for (const item of dto.items) quantities.set(item.productId, (quantities.get(item.productId) || 0) + item.quantity);
    const products = await this.products.find({ _id: { $in: [...quantities.keys()] } });
    if (products.length !== quantities.size) throw new BadRequestException('A product is no longer available.');
    const items = products.map(p => {
      const quantity = quantities.get(p.id)!;
      if (quantity > p.stock || quantity > 20) throw new BadRequestException('Requested quantity is unavailable for ' + p.name);
      return { productId: p.id, name: p.name, price: p.price, quantity };
    });
    const cents = items.reduce((s, item) => s + Math.round(item.price * 100) * item.quantity, 0);
    const subtotal = cents / 100;
    const delivery = subtotal >= 1000 ? 0 : 60;
    return this.orders.create({ customerId, customerName: dto.customerName, phone: dto.phone, address: dto.address, items, subtotal, delivery, total: (cents + delivery * 100) / 100 });
  }
  list(customerId: string, admin: boolean) { return this.orders.find(admin ? {} : { customerId }).sort({ createdAt: -1 }); }
  async update(id: string, dto: UpdateOrderDto) {
    if (!isValidObjectId(id)) throw new NotFoundException('Order not found');
    const order = await this.orders.findByIdAndUpdate(id, { status: dto.status }, { new: true, runValidators: true });
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }
}
