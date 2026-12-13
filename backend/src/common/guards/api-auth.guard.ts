import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';

@Injectable()
export class ApiAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const authHeader = request.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException(
        'Akses ditolak. Header Authorization Bearer wajib disertakan.',
      );
    }

    const token = authHeader.slice(7).trim();
    const expectedToken = process.env.APP_AUTH_TOKEN || 'lorekeeper-dev-token';

    if (token !== expectedToken) {
      throw new UnauthorizedException('Token autentikasi tidak valid.');
    }

    return true;
  }
}