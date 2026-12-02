import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min } from 'class-validator';

export class AssignRoleDto {
  @ApiProperty({ example: 2 })
  @IsInt()
  @Min(1)
  userId!: number;

  @ApiProperty({ example: 3 })
  @IsInt()
  @Min(1)
  roleId!: number;
}