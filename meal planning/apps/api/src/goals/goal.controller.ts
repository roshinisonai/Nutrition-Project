import { Body, Controller, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../common/guards/auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { RequestWithUser } from '../common/types/request-with-user.type';
import { CreateGoalDto } from './dto/create-goal.dto';
import { UpdateGoalDto } from './dto/update-goal.dto';
import { GoalService } from './goal.service';

@ApiTags('Goals')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('goals')
export class GoalController {
  constructor(private readonly goalService: GoalService) {}

  @Post()
  @ApiOperation({ summary: 'Create a health goal for the current user' })
  @ApiResponse({ status: 201, description: 'Goal created' })
  @ApiBody({ type: CreateGoalDto })
  async createGoal(
    @CurrentUser() user: RequestWithUser['user'],
    @Body() dto: CreateGoalDto,
  ) {
    return this.goalService.createGoal(user.id, dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update or pause/complete a goal' })
  @ApiResponse({ status: 200, description: 'Goal updated' })
  @ApiBody({ type: UpdateGoalDto })
  async updateGoal(
    @CurrentUser() user: RequestWithUser['user'],
    @Param('id') goalId: string,
    @Body() dto: UpdateGoalDto,
  ) {
    return this.goalService.updateGoal(user.id, goalId, dto);
  }
}
