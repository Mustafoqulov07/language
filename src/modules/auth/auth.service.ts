import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const username = dto.username.trim();
    const firstName = dto.firstName.trim();
    const lastName = dto.lastName.trim();
    const phoneNumber = dto.phoneNumber.trim();
    const profileImage = dto.profileImage?.trim() || null;

    const [existingUsername, existingPhone] = await Promise.all([
      this.prisma.user.findUnique({
        where: { username },
        select: { id: true },
      }),
      this.prisma.user.findFirst({
        where: { phoneNumber },
        select: { id: true },
      }),
    ]);

    if (existingUsername) {
      throw new ConflictException('Username already exists');
    }

    if (existingPhone) {
      throw new ConflictException('Phone number already exists');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const defaultRole = await this.prisma.role.upsert({
      where: { title: 'USER' },
      update: {},
      create: {
        title: 'USER',
        description: 'Standard user access',
      },
    });

    const user = await this.prisma.user.create({
      data: {
        username,
        firstName,
        lastName,
        profileImage,
        gender: dto.gender,
        birthDate: new Date(dto.birthDate),
        password: hashedPassword,
        phoneNumber,
        roles: {
          create: { roleId: defaultRole.id },
        },
      },
      select: {
        id: true,
        username: true,
        firstName: true,
        lastName: true,
        phoneNumber: true,
        profileImage: true,
        gender: true,
        birthDate: true,
      },
    });

    const permissions = await this.resolveUserPermissions(user.id, ['USER']);
    const userPayload = {
      ...user,
      roles: ['USER'],
      permissions,
    };

    return this.signToken(user.id, user.username, ['USER'], userPayload);
  }

  async login(dto: LoginDto) {
    const username = dto.username.trim();

    const user = await this.prisma.user.findUnique({
      where: { username },
      include: {
        roles: {
          include: { role: true },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid username or password');
    }

    const isMatch = await bcrypt.compare(dto.password, user.password);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid username or password');
    }

    const roleTitles = user.roles.map((r) => r.role.title);
    const permissions = await this.resolveUserPermissions(user.id, roleTitles);
    const { password: _password, roles: _roles, ...safeUser } = user;

    const userPayload = {
      ...safeUser,
      roles: roleTitles,
      permissions,
    };

    return this.signToken(user.id, user.username, roleTitles, userPayload);
  }

  async me(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        firstName: true,
        lastName: true,
        phoneNumber: true,
        profileImage: true,
        gender: true,
        birthDate: true,
        roles: {
          select: {
            role: {
              select: { id: true, title: true, description: true },
            },
          },
        },
        permissions: {
          select: {
            isAllowed: true,
            permission: {
              select: {
                id: true,
                resource: true,
                action: true,
                description: true,
              },
            },
          },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const roleTitles = user.roles.map((r) => r.role.title);
    const effectivePermissions = await this.resolveUserPermissions(
      user.id,
      roleTitles,
    );

    return {
      ...user,
      effectivePermissions,
    };
  }

  private async resolveUserPermissions(
    userId: number,
    roleTitles: string[],
  ): Promise<string[]> {
    if (roleTitles.includes('SUPER_ADMIN')) {
      const allPermissions = await this.prisma.permission.findMany({
        select: { resource: true, action: true },
      });
      return allPermissions.map((p) => `${p.resource}:${p.action}`);
    }

    const [rolePermissions, userPermissions] = await Promise.all([
      roleTitles.length > 0
        ? this.prisma.rolePermission.findMany({
            where: {
              role: {
                title: { in: roleTitles },
              },
            },
            select: {
              permission: {
                select: { resource: true, action: true },
              },
            },
          })
        : Promise.resolve([]),
      this.prisma.userPermission.findMany({
        where: { userId },
        select: {
          isAllowed: true,
          permission: {
            select: { resource: true, action: true },
          },
        },
      }),
    ]);

    const permissionSet = new Set<string>();

    for (const rp of rolePermissions) {
      permissionSet.add(`${rp.permission.resource}:${rp.permission.action}`);
    }

    for (const up of userPermissions) {
      const key = `${up.permission.resource}:${up.permission.action}`;
      if (up.isAllowed) {
        permissionSet.add(key);
      } else {
        permissionSet.delete(key);
      }
    }

    return Array.from(permissionSet);
  }

  private async signToken(
    userId: number,
    username: string,
    roles: string[],
    userData: Record<string, unknown>,
  ) {
    const accessToken = await this.jwtService.signAsync({
      sub: userId,
      userId,
      username,
      roles,
    });

    return {
      accessToken,
      user: userData,
    };
  }
}
