import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { GoalType, GoalStatus } from '@prisma/client';
import { IsDateString, IsEnum, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateGoalDto {
  @ApiProperty({ enum: GoalType, example: GoalType.LOSE })
  @IsEnum(GoalType)
  type: GoalType;

  @ApiPropertyOptional({ example: 60 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  targetWeight?: number;

  @ApiPropertyOptional({ example: 1900 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  calorieTarget?: number;

  @ApiPropertyOptional({ example: { protein: 120, carbs: 220, fat: 60 } })
  @IsOptional()
  macroTargets?: Record<string, number>;

  @ApiPropertyOptional({ example: '2026-10-06T00:00:00.000Z' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ example: '2026-12-06T00:00:00.000Z' })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({ enum: GoalStatus, example: GoalStatus.ACTIVE })
  @IsOptional()
  @IsEnum(GoalStatus)
  status?: GoalStatus;
}
