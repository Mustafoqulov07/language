import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

const normalizeToken = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim().toLowerCase() : value;

const trimString = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CreatePermissionDto {
  @ApiProperty({ example: 'words' })
  @Transform(normalizeToken)
  @IsString()
  @IsNotEmpty()
  @MaxLength(32)
  resource!: string;

  @ApiProperty({ example: 'create' })
  @Transform(normalizeToken)
  @IsString()
  @IsNotEmpty()
  @MaxLength(32)
  action!: string;

  @ApiPropertyOptional({ example: 'Create a new dictionary word' })
  @Transform(trimString)
  @IsOptional()
  @IsString()
  @MaxLength(255)
  description?: string;
}