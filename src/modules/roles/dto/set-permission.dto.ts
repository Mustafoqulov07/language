import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsInt, Min } from 'class-validator';

export class SetRolePermissionDto {
  @ApiProperty({ example: 2 })
  @IsInt()
  @Min(1)
  roleId!: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  permissionId!: number;
}

export class SetUserPermissionDto {
  @ApiProperty({ example: 5 })
  @IsInt()
  @Min(1)
  userId!: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  permissionId!: number;

  @ApiProperty({ example: true })
  @IsBoolean()
  isAllowed!: boolean;
}