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

export class CreatePronunciationDto {
  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  wordId!: number;

  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  categoryId!: number;

  @ApiProperty({ example: '/bʊk/' })
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MaxLength(128)
  value!: string;

  @ApiPropertyOptional({ example: 'https://example.com/audio/book.mp3' })
  @Transform(trimString)
  @IsOptional()
  @IsString()
  @MaxLength(256)
  audio?: string;
}