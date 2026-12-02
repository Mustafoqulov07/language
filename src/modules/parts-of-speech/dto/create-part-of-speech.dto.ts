import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

const trimString = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CreatePartOfSpeechDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  languageId!: number;

  @ApiProperty({ example: 'Noun' })
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  title!: string;

  @ApiPropertyOptional({ example: 'n.' })
  @Transform(trimString)
  @IsOptional()
  @IsString()
  @MaxLength(16)
  shortTitle?: string;

  @ApiPropertyOptional({
    example: 'A word that names a person, place, or thing',
  })
  @Transform(trimString)
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 1, default: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  position?: number;
}