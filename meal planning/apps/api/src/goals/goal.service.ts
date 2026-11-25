import { Injectable, NotFoundException } from '@nestjs/common';
import { GoalStatus, GoalType, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateGoalDto } from './dto/create-goal.dto';
import { UpdateGoalDto } from './dto/update-goal.dto';

@Injectable()
export class GoalService {
  constructor(private readonly prisma: PrismaService) {}

  async createGoal(userId: string, dto: CreateGoalDto) {
    const profile = await this.prisma.profile.findUnique({ where: { userId } });
    const calorieTarget = dto.calorieTarget ?? this.deriveCalorieTarget(profile, dto.type, dto.targetWeight);
    const macroTargets = dto.macroTargets ?? this.deriveMacroTargets(calorieTarget, dto.type, profile?.weightKg);

    return this.prisma.goal.create({
      data: {
        userId,
        type: dto.type,
        targetWeight: dto.targetWeight ?? profile?.weightKg ?? null,
        calorieTarget,
        macroTargets,
        startDate: dto.startDate ? new Date(dto.startDate) : new Date(),
        endDate: dto.endDate ? new Date(dto.endDate) : new Date(Date.now() + 1000 * 60 * 60 * 24 * 90),
        status: dto.status ?? GoalStatus.ACTIVE,
      },
    });
  }

  async updateGoal(userId: string, goalId: string, dto: UpdateGoalDto) {
    const existingGoal = await this.prisma.goal.findUnique({ where: { id: goalId } });

    if (!existingGoal) {
      throw new NotFoundException('Goal not found');
    }

    if (existingGoal.userId !== userId) {
      throw new NotFoundException('Goal not found');
    }

    const profile = await this.prisma.profile.findUnique({ where: { userId } });
    const safeType = dto.type ?? existingGoal.type;
    const safeCalorieTarget =
      dto.calorieTarget ??
      existingGoal.calorieTarget ??
      this.deriveCalorieTarget(profile, safeType, dto.targetWeight ?? existingGoal.targetWeight ?? profile?.weightKg);
    const safeMacroTargets =
      dto.macroTargets ??
      existingGoal.macroTargets ??
      this.deriveMacroTargets(safeCalorieTarget, safeType, profile?.weightKg);

    return this.prisma.goal.update({
      where: { id: goalId },
      data: {
        ...dto,
        type: safeType,
        calorieTarget: safeCalorieTarget,
        macroTargets: safeMacroTargets,
        targetWeight: dto.targetWeight ?? existingGoal.targetWeight,
        startDate: dto.startDate ? new Date(dto.startDate) : existingGoal.startDate,
        endDate: dto.endDate ? new Date(dto.endDate) : existingGoal.endDate,
      },
    });
  }

  private deriveCalorieTarget(
    profile: { tdee?: number | null; weightKg?: number | null } | null,
    type: GoalType,
    targetWeight?: number | null,
  ) {
    const tdee = profile?.tdee ?? 2000;

    switch (type) {
      case GoalType.LOSE:
        return Math.max(1400, tdee - 400);
      case GoalType.GAIN:
        return tdee + 300;
      case GoalType.MAINTAIN:
        return tdee;
      case GoalType.MUSCLE:
        return tdee + 200;
      case GoalType.CUSTOM:
        return targetWeight ? Math.max(1500, tdee - 200) : tdee;
      default:
        return tdee;
    }
  }

  private deriveMacroTargets(calorieTarget: number, type: GoalType, weightKg?: number | null) {
    const currentWeight = weightKg ?? 70;
    const proteinGrams = Math.max(80, Math.round(currentWeight * (type === GoalType.LOSE ? 1.8 : 2.0)));
    const carbsCalories = Math.round(calorieTarget * 0.45);
    const fatCalories = Math.round(calorieTarget * 0.25);

    return {
      protein: proteinGrams,
      carbs: Math.round(carbsCalories / 4),
      fat: Math.round(fatCalories / 9),
    };
  }
}
