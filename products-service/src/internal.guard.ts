import { CanActivate, ExecutionContext, Injectable, ForbiddenException } from '@nestjs/common';
import { timingSafeEqual } from 'crypto';
@Injectable()
export class InternalGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest();
    const wanted = Buffer.from(process.env.INTERNAL_API_KEY || '');
    const supplied = Buffer.from(typeof req.headers['x-internal-key'] === 'string' ? req.headers['x-internal-key'] : '');
    if (wanted.length < 24 || supplied.length !== wanted.length || !timingSafeEqual(supplied, wanted)) throw new ForbiddenException('Service access denied');
    return true;
  }
}
