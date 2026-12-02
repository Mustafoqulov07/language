import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { PrismaService } from '../../prisma/prisma.service';
import { AuthUserPayload } from '../decorators/current-user.decorator';
import {
  PERMISSIONS_KEY,
  RequiredPermission,
} from '../decorators/permissions.decorator';

interface RequestWithUser extends Request {
  user?: AuthUserPayload;
}

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const required = this.reflector.getAllAndOverride<RequiredPermission[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!required || required.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const authUser = request.user;

    if (!authUser?.userId) {
      throw new ForbiddenException('User context not found');
    }

    const dbUser = await this.prisma.user.findUnique({
      where: { id: authUser.userId },
      select: {
        id: true,
        roles: {
          select: {
            role: {
              select: {
                title: true,
                permissions: {
                  select: {
                    permission: {
                      select: {
                        resource: true,
                        action: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
        permissions: {
          select: {
            isAllowed: true,
            permission: {
              select: {
                resource: true,
                action: true,
              },
            },
          },
        },
      },
    });

    if (!dbUser) {
      throw new ForbiddenException('User does not exist');
    }

    const roleTitles = dbUser.roles.map((ur) => ur.role.title);
    if (roleTitles.includes('SUPER_ADMIN')) {
      return true;
    }

    const allowedSet = new Set<string>();

    for (const ur of dbUser.roles) {
      for (const rp of ur.role.permissions) {
        allowedSet.add(`${rp.permission.resource}:${rp.permission.action}`);
      }
    }

    for (const up of dbUser.permissions) {
      const key = `${up.permission.resource}:${up.permission.action}`;
      if (up.isAllowed) {
        allowedSet.add(key);
      } else {
        allowedSet.delete(key);
      }
    }

    const hasAll = required.every((perm) =>
      allowedSet.has(`${perm.resource}:${perm.action}`),
    );

    if (!hasAll) {
      throw new ForbiddenException('Insufficient permissions');
    }

    return true;
  }
}
