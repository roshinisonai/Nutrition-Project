import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'user@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'securePassword123' })
  @MinLength(8)
  @IsString()
  password: string;

  @ApiPropertyOptional({ example: 'nutrition_user' })
  @IsOptional()
  @IsString()
  username?: string;
}
