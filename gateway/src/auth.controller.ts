import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { ProxyService } from './proxy.service';

const AUTH = () => process.env.AUTH_SERVICE_URL || 'http://localhost:3001';

// مسارات عامة (بدون توكن)
@Controller('auth')
export class AuthProxyController {
  constructor(private proxy: ProxyService) {}

  @Post('signup')
  signup(@Body() body: any) {
    return this.proxy.forward(AUTH(), '/auth/signup', 'POST', body);
  }

  @Post('login')
  @HttpCode(200)
  login(@Body() body: any) {
    return this.proxy.forward(AUTH(), '/auth/login', 'POST', body);
  }
}
