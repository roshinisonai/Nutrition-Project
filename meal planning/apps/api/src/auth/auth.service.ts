import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Role, User } from '@prisma/client';
import * as argon2 from 'argon2';
import * as jwt from 'jsonwebtoken';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async register(dto: RegisterDto) {
    const email = dto.email.toLowerCase();
    const existingUser = await this.prisma.user.findUnique({ where: { email } });

    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    const passwordHash = await argon2.hash(dto.password);
    const user = await this.prisma.user.create({
      data: {
        email,
        username: dto.username ?? dto.email.split('@')[0],
        passwordHash,
        role: Role.USER,
        isVerified: true,
      },
    });

    const tokens = this.issueTokens(user);

    return {
      user: this.serializeUser(user),
      ...tokens,
    };
  }

  async login(dto: LoginDto) {
    const email = dto.email.toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const passwordMatches = await argon2.verify(user.passwordHash, dto.password);

    if (!passwordMatches) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const tokens = this.issueTokens(user);

    return {
      user: this.serializeUser(user),
      ...tokens,
    };
  }

  async refresh(dto: RefreshTokenDto) {
    const payload = this.verifyRefreshToken(dto.refreshToken);
    const user = await this.prisma.user.findUnique({ where: { id: payload.sub } });

    if (!user) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const tokens = this.issueTokens(user);

    return {
      user: this.serializeUser(user),
      ...tokens,
    };
  }

  async logout() {
    return { message: 'Logged out successfully' };
  }

  async validateUser(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return user;
  }

  verifyAccessToken(token: string) {
    const secret = process.env.JWT_ACCESS_SECRET ?? 'dev-access-secret';

    return jwt.verify(token, secret) as { sub: string; role: Role; type: 'access' };
  }

  verifyRefreshToken(token: string) {
    const secret = process.env.JWT_REFRESH_SECRET ?? 'dev-refresh-secret';

    return jwt.verify(token, secret) as { sub: string; role: Role; type: 'refresh' };
  }

  private issueTokens(user: User) {
    const accessToken = jwt.sign(
      { sub: user.id, role: user.role, type: 'access' },
      process.env.JWT_ACCESS_SECRET ?? 'dev-access-secret',
      { expiresIn: '15m' },
    );

    const refreshToken = jwt.sign(
      { sub: user.id, role: user.role, type: 'refresh' },
      process.env.JWT_REFRESH_SECRET ?? 'dev-refresh-secret',
      { expiresIn: '7d' },
    );

    return { accessToken, refreshToken };
  }

  private serializeUser(user: User) {
    return {
      id: user.id,
      email: user.email,
      username: user.username,
      role: user.role,
      isVerified: user.isVerified,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
