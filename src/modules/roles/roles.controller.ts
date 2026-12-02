import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { AuthUserPayload } from '../../common/decorators/current-user.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { AssignRoleDto } from './dto/assign-role.dto';
import {
  SetRolePermissionDto,
  SetUserPermissionDto,
} from './dto/set-permission.dto';
import { RolesService } from './roles.service';

@ApiTags('Roles & Permissions')
@Controller('roles')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@ApiBearerAuth()
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Get()
  @RequirePermissions({ resource: 'roles', action: 'read' })
  @ApiOperation({ summary: 'Get all roles with their permissions' })
  findAllRoles() {
    return this.rolesService.findAllRoles();
  }

  @Post('assign')
  @RequirePermissions({ resource: 'roles', action: 'update' })
  @ApiOperation({ summary: 'Assign a role to a user by IDs' })
  assignRole(
    @CurrentUser() user: AuthUserPayload,
    @Body() dto: AssignRoleDto,
  ) {
    return this.rolesService.assignRoleToUser(user.userId, dto);
  }

  @Post('permissions/role')
  @RequirePermissions({ resource: 'permissions', action: 'update' })
  @ApiOperation({ summary: 'Attach a permission to a role by IDs' })
  addPermissionToRole(
    @CurrentUser() user: AuthUserPayload,
    @Body() dto: SetRolePermissionDto,
  ) {
    return this.rolesService.addPermissionToRole(user.userId, dto);
  }

  @Post('permissions/user')
  @RequirePermissions({ resource: 'permissions', action: 'update' })
  @ApiOperation({ summary: 'Set user-specific permission override by IDs' })
  setUserPermission(
    @CurrentUser() user: AuthUserPayload,
    @Body() dto: SetUserPermissionDto,
  ) {
    return this.rolesService.setUserPermission(user.userId, dto);
  }
}