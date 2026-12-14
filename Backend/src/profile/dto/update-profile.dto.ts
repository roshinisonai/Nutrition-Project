import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ActivityLevel, Sex } from '@prisma/client';
import { IsArray, IsEnum, IsNumber, IsOptional, Min } from 'class-validator';

export class UpdateProfileDto {
  @ApiPropertyOptional({ example: 29 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  age?: number;

  @ApiPropertyOptional({ enum: Sex, example: Sex.FEMALE })
  @IsOptional()
  @IsEnum(Sex)
  sex?: Sex;

  @ApiPropertyOptional({ example: 165 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  heightCm?: number;

  @ApiPropertyOptional({ example: 62 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  weightKg?: number;

  @ApiPropertyOptional({ enum: ActivityLevel, example: ActivityLevel.MODERATE })
  @IsOptional()
  @IsEnum(ActivityLevel)
  activityLevel?: ActivityLevel;

  @ApiPropertyOptional({ type: [String], example: ['hypertension'] })
  @IsOptional()
  @IsArray()
  conditions?: string[];
}
