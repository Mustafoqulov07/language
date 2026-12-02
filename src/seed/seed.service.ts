import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { Gender } from '../../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';

const RESOURCES = [
  'users',
  'roles',
  'permissions',
  'languages',
  'parts-of-speech',
  'property-categories',
  'properties',
  'dictionaries',
  'words',
  'meanings',
  'examples',
  'pronunciation-categories',
  'pronunciations',
] as const;

const ACTIONS = ['create', 'read', 'update', 'delete'] as const;

const DEFAULT_ROLES = [
  { title: 'ADMIN', description: 'Administrative access' },
  { title: 'USER', description: 'Standard user access' },
];

function buildDefaultPermissions() {
  const list: { resource: string; action: string; description: string }[] = [];
  for (const resource of RESOURCES) {
    for (const action of ACTIONS) {
      list.push({
        resource,
        action,
        description: `${action} ${resource}`,
      });
    }
  }
  return list;
}

function chunkArray<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}

const DEFAULT_PERMISSIONS = buildDefaultPermissions();

const ROLE_PERMISSION_MAP: Record<string, string[]> = {
  ADMIN: DEFAULT_PERMISSIONS.map((p) => `${p.resource}:${p.action}`),
  USER: RESOURCES.map((resource) => `${resource}:read`),
};

@Injectable()
export class SeedService implements OnModuleInit {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.syncRolesAndPermissions();
    await this.syncSuperAdmin();
  }

  private async syncRolesAndPermissions(): Promise<void> {
    const superAdminRoleTitle =
      this.configService.get<string>('SUPERADMIN_ROLE') || 'SUPER_ADMIN';

    const rolesToSync = [
      ...DEFAULT_ROLES,
      {
        title: superAdminRoleTitle,
        description: 'System super administrator role',
      },
    ];

    const roleIdByTitle = new Map<string, number>();

    for (const item of rolesToSync) {
      const role = await this.prisma.role.upsert({
        where: { title: item.title },
        update: { description: item.description },
        create: item,
        select: { id: true, title: true },
      });
      roleIdByTitle.set(role.title, role.id);
    }

    const permissionIdByKey = new Map<string, number>();

    for (const chunk of chunkArray(DEFAULT_PERMISSIONS, 10)) {
      const records = await Promise.all(
        chunk.map((perm) =>
          this.prisma.permission.upsert({
            where: {
              resource_action: {
                resource: perm.resource,
                action: perm.action,
              },
            },
            update: { description: perm.description },
            create: perm,
            select: { id: true, resource: true, action: true },
          }),
        ),
      );

      for (const record of records) {
        permissionIdByKey.set(`${record.resource}:${record.action}`, record.id);
      }
    }

    const rolePermPairs: { roleId: number; permissionId: number }[] = [];
    for (const [roleTitle, keys] of Object.entries(ROLE_PERMISSION_MAP)) {
      const roleId = roleIdByTitle.get(roleTitle);
      if (!roleId) continue;

      for (const key of keys) {
        const permissionId = permissionIdByKey.get(key);
        if (permissionId) {
          rolePermPairs.push({ roleId, permissionId });
        }
      }
    }

    for (const chunk of chunkArray(rolePermPairs, 15)) {
      await Promise.all(
        chunk.map(({ roleId, permissionId }) =>
          this.prisma.rolePermission.upsert({
            where: {
              roleId_permissionId: { roleId, permissionId },
            },
            update: {},
            create: { roleId, permissionId },
          }),
        ),
      );
    }

    this.logger.log('Default roles and permissions synchronized');
  }

  private async syncSuperAdmin(): Promise<void> {
    const username =
      this.configService.get<string>('SUPERADMIN_USERNAME') || 'superadmin';
    const rawPassword =
      this.configService.get<string>('SUPERADMIN_PASSWORD') || 'ChangeMe123!';
    const phoneNumber =
      this.configService.get<string>('SUPERADMIN_PHONE') || '+998900000000';
    const roleTitle =
      this.configService.get<string>('SUPERADMIN_ROLE') || 'SUPER_ADMIN';

    const role = await this.prisma.role.findUnique({
      where: { title: roleTitle },
      select: { id: true },
    });

    if (!role) {
      return;
    }

    const existingUser = await this.prisma.user.findUnique({
      where: { username },
      select: {
        id: true,
        roles: {
          select: { roleId: true },
        },
      },
    });

    if (!existingUser) {
      const hashedPassword = await bcrypt.hash(rawPassword, 10);
      await this.prisma.user.create({
        data: {
          username,
          firstName: 'Jahongir',
          lastName: 'Mustafoqulov',
          gender: Gender.male,
          birthDate: new Date('2007-12-22'),
          password: hashedPassword,
          phoneNumber,
          roles: {
            create: { roleId: role.id },
          },
        },
      });
      this.logger.log(
        `SuperAdmin created (${username}) with role ${roleTitle}`,
      );
      return;
    }

    const hasRole = existingUser.roles.some((r) => r.roleId === role.id);
    if (!hasRole) {
      await this.prisma.userRole.create({
        data: {
          userId: existingUser.id,
          roleId: role.id,
        },
      });
    }
  }
}