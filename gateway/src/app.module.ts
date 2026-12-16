import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ProxyService } from './proxy.service';
import { AuthGuard } from './auth.guard';
import { AuthProxyController } from './auth.controller';
import { ProductsProxyController, OrdersProxyController } from './products.controller';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true })],
  controllers: [AuthProxyController, ProductsProxyController, OrdersProxyController],
  providers: [ProxyService, AuthGuard],
})
export class AppModule {}
