import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AssignRoleDto } from './dto/assign-role.dto';
import {
  SetRolePermissionDto,
  SetUserPermissionDto,
} from './dto/set-permission.dto';

const SUPER_ADMIN_ROLE = 'SUPER_ADMIN';

@Injectable()
export class RolesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAllRoles() {
    return this.prisma.role.findMany({
      include: {
        permissions: {
          include: {
            permission: true,
          },
        },
      },
      orderBy: { id: 'asc' },
    });
  }

  private async isSuperAdminUser(userId: number): Promise<boolean> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        roles: {
          select: {
            role: {
              select: { title: true },
            },
          },
        },
      },
    });

    if (!user) {
      throw new ForbiddenException('User context not found');
    }

    return user.roles.some((ur) => ur.role.title === SUPER_ADMIN_ROLE);
  }

  async assignRoleToUser(actorId: number, dto: AssignRoleDto) {
    const [actorIsSuperAdmin, user, role] = await Promise.all([
      this.isSuperAdminUser(actorId),
      this.prisma.user.findUnique({
        where: { id: dto.userId },
        select: {
          id: true,
          username: true,
          firstName: true,
          lastName: true,
          roles: {
            select: {
              role: {
                select: { title: true },
              },
            },
          },
        },
      }),
      this.prisma.role.findUnique({
        where: { id: dto.roleId },
      }),
    ]);

    if (!user) {
      throw new NotFoundException(`User #${dto.userId} not found`);
    }
    if (!role) {
      throw new NotFoundException(`Role #${dto.roleId} not found`);
    }

    const targetIsSuperAdmin = user.roles.some(
      (ur) => ur.role.title === SUPER_ADMIN_ROLE,
    );

    if (role.title === SUPER_ADMIN_ROLE && !actorIsSuperAdmin) {
      throw new ForbiddenException(
        'Only SUPER_ADMIN can assign the SUPER_ADMIN role',
      );
    }

    if (targetIsSuperAdmin && !actorIsSuperAdmin) {
      throw new ForbiddenException(
        'Only SUPER_ADMIN can modify roles of a SUPER_ADMIN user',
      );
    }

    return this.prisma.userRole.upsert({
      where: {
        userId_roleId: {
          userId: dto.userId,
          roleId: dto.roleId,
        },
      },
      update: {},
      create: {
        userId: dto.userId,
        roleId: dto.roleId,
      },
      include: {
        user: {
          select: { id: true, username: true, firstName: true, lastName: true },
        },
        role: true,
      },
    });
  }

  async addPermissionToRole(actorId: number, dto: SetRolePermissionDto) {
    const [actorIsSuperAdmin, role, permission] = await Promise.all([
      this.isSuperAdminUser(actorId),
      this.prisma.role.findUnique({ where: { id: dto.roleId } }),
      this.prisma.permission.findUnique({ where: { id: dto.permissionId } }),
    ]);

    if (!role) {
      throw new NotFoundException(`Role #${dto.roleId} not found`);
    }
    if (!permission) {
      throw new NotFoundException(`Permission #${dto.permissionId} not found`);
    }

    if (role.title === SUPER_ADMIN_ROLE && !actorIsSuperAdmin) {
      throw new ForbiddenException(
        'Only SUPER_ADMIN can modify SUPER_ADMIN role permissions',
      );
    }

    return this.prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: dto.roleId,
          permissionId: dto.permissionId,
        },
      },
      update: {},
      create: {
        roleId: dto.roleId,
        permissionId: dto.permissionId,
      },
      include: {
        role: true,
        permission: true,
      },
    });
  }

  async setUserPermission(actorId: number, dto: SetUserPermissionDto) {
    const [actorIsSuperAdmin, user, permission] = await Promise.all([
      this.isSuperAdminUser(actorId),
      this.prisma.user.findUnique({
        where: { id: dto.userId },
        select: {
          id: true,
          username: true,
          firstName: true,
          lastName: true,
          roles: {
            select: {
              role: {
                select: { title: true },
              },
            },
          },
        },
      }),
      this.prisma.permission.findUnique({ where: { id: dto.permissionId } }),
    ]);

    if (!user) {
      throw new NotFoundException(`User #${dto.userId} not found`);
    }
    if (!permission) {
      throw new NotFoundException(`Permission #${dto.permissionId} not found`);
    }

    const targetIsSuperAdmin = user.roles.some(
      (ur) => ur.role.title === SUPER_ADMIN_ROLE,
    );

    if (targetIsSuperAdmin && !actorIsSuperAdmin) {
      throw new ForbiddenException(
        'Only SUPER_ADMIN can modify permissions of a SUPER_ADMIN user',
      );
    }

    return this.prisma.userPermission.upsert({
      where: {
        userId_permissionId: {
          userId: dto.userId,
          permissionId: dto.permissionId,
        },
      },
      update: {
        isAllowed: dto.isAllowed,
      },
      create: {
        userId: dto.userId,
        permissionId: dto.permissionId,
        isAllowed: dto.isAllowed,
      },
      include: {
        user: {
          select: { id: true, username: true, firstName: true, lastName: true },
        },
        permission: true,
      },
    });
  }
}
