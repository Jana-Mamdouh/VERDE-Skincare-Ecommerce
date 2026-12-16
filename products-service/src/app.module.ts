import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { Product, ProductSchema } from './products/product.schema';
import { ProductsController } from './products/products.controller';
import { ProductsService } from './products/products.service';
import { Order, OrderSchema } from './orders/order.schema';
import { OrdersController } from './orders/orders.controller';
import { OrdersService } from './orders/orders.service';
import { InternalGuard } from './internal.guard';
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRootAsync({ inject: [ConfigService], useFactory: (config: ConfigService) => ({ uri: config.getOrThrow<string>('MONGODB_URI') }) }),
    MongooseModule.forFeature([{ name: Product.name, schema: ProductSchema }, { name: Order.name, schema: OrderSchema }]),
  ],
  controllers: [ProductsController, OrdersController],
  providers: [ProductsService, OrdersService, InternalGuard],
})
export class AppModule {}
