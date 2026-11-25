import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsOptional, IsString } from 'class-validator';

export class UpdateDietaryRestrictionsDto {
  @ApiPropertyOptional({ type: [String], example: ['peanuts', 'shellfish'] })
  @IsOptional()
  @IsArray()
  allergies?: string[];

  @ApiPropertyOptional({ example: 'vegetarian' })
  @IsOptional()
  @IsString()
  dietType?: string;

  @ApiPropertyOptional({ type: [String], example: ['mushrooms', 'spinach'] })
  @IsOptional()
  @IsArray()
  dislikes?: string[];

  @ApiPropertyOptional({ type: [String], example: ['Mediterranean', 'Japanese'] })
  @IsOptional()
  @IsArray()
  cuisinePrefs?: string[];
}
