import {
  ConflictException,
  BadRequestException,
  Injectable,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { JwtService } from '@nestjs/jwt';
import { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { User, UserDocument } from './users/user.schema';
import { LoginDto, SignupDto } from './auth.dto';

@Injectable()
export class AuthService implements OnModuleInit {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private jwt: JwtService,
  ) {}

  async onModuleInit() {
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;
    if (!email && !password) return;
    if (!email || !password || password.length < 12) throw new Error('Configure ADMIN_EMAIL and ADMIN_PASSWORD (at least 12 characters)');
    const existing = await this.userModel.findOne({ email });
    if (existing) {
      if (existing.role !== 'admin') throw new Error('Configured admin email already belongs to a customer');
      return;
    }
    await this.userModel.create({ email, name: 'Store Admin', password: await bcrypt.hash(password, 12), role: 'admin' });
  }

  async signup(dto: SignupDto) {
    const exists = await this.userModel.findOne({ email: dto.email.trim().toLowerCase() });
    if (exists) throw new ConflictException('Email already registered');
    if (Buffer.byteLength(dto.password, 'utf8') > 72) throw new BadRequestException('Password is too long');
    const hashed = await bcrypt.hash(dto.password, 12);
    try {
      const user = await this.userModel.create({ name: dto.name.trim(), email: dto.email.trim().toLowerCase(), password: hashed, role: 'customer' });
      return this.buildResponse(user);
    } catch (error) {
      if (error?.code === 11000) throw new ConflictException('Email already registered');
      throw error;
    }
  }

  async login(dto: LoginDto) {
    const user = await this.userModel.findOne({ email: dto.email.trim().toLowerCase() });
    if (!user) throw new UnauthorizedException('Invalid email or password');
    const ok = await bcrypt.compare(dto.password, user.password);
    if (!ok) throw new UnauthorizedException('Invalid email or password');
    return this.buildResponse(user);
  }

  async validate(token: string) {
    try {
      const payload = await this.jwt.verifyAsync(token);
      const user = await this.userModel.findById(payload.sub);
      if (!user) throw new UnauthorizedException();
      return { valid: true, user: { id: user.id, email: user.email, name: user.name, role: user.role || 'customer' } };
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }

  private async buildResponse(user: UserDocument) {
    const payload = { sub: user.id, email: user.email, name: user.name };
    const token = await this.jwt.signAsync(payload);
    return {
      message: 'Success',
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role || 'customer' },
    };
  }
}
