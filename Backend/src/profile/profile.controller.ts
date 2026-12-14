import { Body, Controller, Get, Put, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { RequestWithUser } from '../common/types/request-with-user.type';
import { AuthGuard } from '../common/guards/auth.guard';
import { UpdateDietaryRestrictionsDto } from './dto/update-dietary-restrictions.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ProfileService } from './profile.service';

@ApiTags('Profile')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('profile')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get()
  @ApiOperation({ summary: 'Get the current user profile' })
  @ApiResponse({ status: 200, description: 'Profile fetched successfully' })
  async getProfile(@CurrentUser() user: RequestWithUser['user']) {
    return this.profileService.getProfile(user.id);
  }

  @Put()
  @ApiOperation({ summary: 'Upsert the profile metrics and activity data' })
  @ApiResponse({ status: 200, description: 'Profile updated successfully' })
  @ApiBody({ type: UpdateProfileDto })
  async updateProfile(
    @CurrentUser() user: RequestWithUser['user'],
    @Body() dto: UpdateProfileDto,
  ) {
    return this.profileService.updateProfile(user.id, dto);
  }

  @Put('dietary-restrictions')
  @ApiOperation({ summary: 'Update dietary restrictions, allergies and cuisines' })
  @ApiResponse({ status: 200, description: 'Dietary restrictions updated' })
  @ApiBody({ type: UpdateDietaryRestrictionsDto })
  async updateDietaryRestrictions(
    @CurrentUser() user: RequestWithUser['user'],
    @Body() dto: UpdateDietaryRestrictionsDto,
  ) {
    return this.profileService.updateDietaryRestrictions(user.id, dto);
  }
}
