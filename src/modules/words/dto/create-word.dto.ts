import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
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

export class CreateWordDto {
  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  dictionaryId!: number;

  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  partOfSpeechId!: number;

  @ApiProperty({ example: 'book' })
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MaxLength(128)
  value!: string;

  @ApiPropertyOptional({ example: 'book' })
  @Transform(trimString)
  @IsOptional()
  @IsString()
  @MaxLength(128)
  normalizedValue?: string;
}