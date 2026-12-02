import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

const trimString = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CreateLanguageDto {
  @ApiProperty({ example: 'English' })
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  title!: string;

  @ApiProperty({ example: 'English' })
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  nativeTitle!: string;

  @ApiProperty({ example: 'en' })
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MaxLength(8)
  shortCode!: string;

  @ApiPropertyOptional({ example: false, default: false })
  @IsOptional()
  @IsBoolean()
  isRtl?: boolean;
}