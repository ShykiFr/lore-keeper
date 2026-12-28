import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { hashPassword, signToken, verifyPassword } from './auth.utils.js';

const ONE_DAY = 60 * 60 * 24;
const DEFAULT_EXPIRY = ONE_DAY;
const REMEMBER_EXPIRY = ONE_DAY * 14;

type PublicUser = { id: number; username: string; email: string };

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findFirst({
      where: {
        OR: [
          { username: { equals: dto.username, mode: 'insensitive' } },
          { email: dto.email },
        ],
      },
    });

    if (existing) {
      const field =
        existing.email === dto.email ? 'Email' : 'Keeper Handle';
      throw new ConflictException(`${field} sudah terdaftar.`);
    }

    const user = await this.prisma.user.create({
      data: {
        username: dto.username,
        email: dto.email,
        passwordHash: await hashPassword(dto.password),
      },
    });

    return this.buildAuthResponse(user, DEFAULT_EXPIRY);
  }

  async login(dto: LoginDto) {
    const identifier = dto.identifier;
    const user = await this.prisma.user.findFirst({
      where: identifier.includes('@')
        ? { email: identifier.toLowerCase() }
        : { username: { equals: identifier, mode: 'insensitive' } },
    });

    if (!user || !(await verifyPassword(dto.password, user.passwordHash))) {
      throw new UnauthorizedException(
        'Keeper ID/email atau passkey salah.',
      );
    }

    return this.buildAuthResponse(
      user,
      dto.rememberMe ? REMEMBER_EXPIRY : DEFAULT_EXPIRY,
    );
  }

  async getProfile(userId: number): Promise<PublicUser> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User tidak ditemukan.');
    }
    return this.toPublicUser(user);
  }

  private buildAuthResponse(user: PublicUser, expiresIn: number) {
    return {
      accessToken: signToken(
        { sub: user.id, username: user.username },
        expiresIn,
      ),
      expiresIn,
      user: this.toPublicUser(user),
    };
  }

  private toPublicUser(user: PublicUser): PublicUser {
    return { id: user.id, username: user.username, email: user.email };
  }
}
