import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { CefrLevel } from '../../../../generated/prisma/client';

const trimString = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CreateMeaningDto {
  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  wordId!: number;

  @ApiPropertyOptional({ example: 'kitob' })
  @Transform(trimString)
  @IsOptional()
  @IsString()
  @MaxLength(128)
  shortValue?: string;

  @ApiProperty({ example: 'A set of written or printed pages bound together' })
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  value!: string;

  @ApiPropertyOptional({
    example: 'a set of written or printed pages bound together',
  })
  @Transform(trimString)
  @IsOptional()
  @IsString()
  normalizedValue?: string;

  @ApiPropertyOptional({ example: 'Common everyday meaning' })
  @Transform(trimString)
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({ enum: CefrLevel, example: CefrLevel.a1 })
  @IsOptional()
  @IsEnum(CefrLevel)
  cefrLevel?: CefrLevel;

  @ApiPropertyOptional({ example: 1, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  position?: number;

  @ApiPropertyOptional({ type: [Number], example: [1, 2] })
  @IsOptional()
  @IsArray()
  @Type(() => Number)
  @IsInt({ each: true })
  @Min(1, { each: true })
  propertyIds?: number[];
}