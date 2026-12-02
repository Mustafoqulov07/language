import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

const trimString = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CreateDictionaryDto {
  @ApiProperty({ example: 'English - Uzbek Explanatory Dictionary' })
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MaxLength(128)
  title!: string;

  @ApiPropertyOptional({ example: 'Bilingual dictionary with CEFR levels' })
  @Transform(trimString)
  @IsOptional()
  @IsString()
  @MaxLength(255)
  description?: string;

  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  sourceLanguageId!: number;

  @ApiProperty({ example: 2 })
  @IsInt()
  @Min(1)
  targetLanguageId!: number;

  @ApiPropertyOptional({ example: true, default: false })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}