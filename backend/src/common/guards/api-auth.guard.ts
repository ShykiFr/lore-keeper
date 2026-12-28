import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import { type TokenPayload, verifyToken } from '../../auth/auth.utils.js';

export type AuthenticatedRequest = Request & { user: TokenPayload };

@Injectable()
export class ApiAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authHeader = request.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException(
        'Akses ditolak. Header Authorization Bearer wajib disertakan.',
      );
    }

    const token = authHeader.slice(7).trim();
    const payload = verifyToken(token);

    if (!payload) {
      throw new UnauthorizedException(
        'Token autentikasi tidak valid atau sudah kedaluwarsa. Silakan login ulang.',
      );
    }

    request.user = payload;
    return true;
  }
}
