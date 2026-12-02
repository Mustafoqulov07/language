import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { AuthUserPayload } from '../decorators/current-user.decorator';

interface JwtTokenPayload {
  sub?: number;
  userId?: number;
  username: string;
  roles?: string[];
}

interface RequestWithUser extends Request {
  user?: AuthUserPayload;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const authHeader = request.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Bearer token is missing');
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw new UnauthorizedException('Invalid bearer token');
    }

    try {
      const secret = this.configService.getOrThrow<string>('JWT_SECRET');
      const decoded = await this.jwtService.verifyAsync<JwtTokenPayload>(
        token,
        { secret },
      );

      const userId = decoded.userId ?? decoded.sub;
      if (!userId || !decoded.username) {
        throw new UnauthorizedException('Invalid token payload');
      }

      request.user = {
        userId,
        username: decoded.username,
        roles: decoded.roles ?? [],
      };

      return true;
    } catch {
      throw new UnauthorizedException('Token expired or invalid');
    }
  }
}