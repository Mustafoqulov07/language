import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Gender } from '../../../../generated/prisma/client';

const trimValue = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class RegisterDto {
  @ApiProperty({ example: 'ali_valiyev' })
  @Transform(trimValue)
  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  username!: string;

  @ApiProperty({ example: 'Ali' })
  @Transform(trimValue)
  @IsString()
  @IsNotEmpty()
  @MaxLength(32)
  firstName!: string;

  @ApiProperty({ example: 'Valiyev' })
  @Transform(trimValue)
  @IsString()
  @IsNotEmpty()
  @MaxLength(32)
  lastName!: string;

  @ApiProperty({ example: '+998901234567' })
  @Transform(trimValue)
  @IsString()
  @IsNotEmpty()
  @MaxLength(32)
  @Matches(/^\+?[1-9]\d{7,14}$/, {
    message: 'phoneNumber must be a valid international phone number',
  })
  phoneNumber!: string;

  @ApiPropertyOptional({ example: 'https://example.com/avatar.png' })
  @Transform(trimValue)
  @IsOptional()
  @IsString()
  @MaxLength(256)
  profileImage?: string;

  @ApiProperty({ enum: Gender, example: Gender.male })
  @IsEnum(Gender)
  gender!: Gender;

  @ApiProperty({ example: '2002-05-15' })
  @IsDateString()
  birthDate!: string;

  @ApiProperty({ example: 'Secret123!' })
  @IsString()
  @MinLength(6)
  @MaxLength(128)
  password!: string;
}