import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ProxyService } from './proxy.service';

// يرفض أي طلب بدون توكن صالح، ويضيف بيانات المستخدم إلى الطلب
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private proxy: ProxyService) {}

  async canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest();
    const header: string = req.headers['authorization'] || '';
    const [type, token] = header.split(' ');
    if (type !== 'Bearer' || !token) {
      throw new UnauthorizedException('Missing or malformed Authorization header');
    }
    const result = await this.proxy.forward(
      process.env.AUTH_SERVICE_URL || 'http://localhost:3001',
      '/auth/validate',
      'POST',
      { token },
    );
    req.user = result.user;
    return true;
  }
}
