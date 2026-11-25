import { GoalType } from '@prisma/client';
import { GoalService } from './goal.service';

describe('GoalService', () => {
  it('creates a weight-loss goal with targeted calories and macros', async () => {
    const prisma = {
      profile: {
        findUnique: jest.fn().mockResolvedValue({
          tdee: 2100,
          weightKg: 62,
        }),
      },
      goal: {
        create: jest.fn().mockResolvedValue({
          type: GoalType.LOSE,
          calorieTarget: 1700,
          macroTargets: {
            protein: 111,
            carbs: 191,
            fat: 47,
          },
        }),
      },
    };

    const service = new GoalService(prisma as any);

    const result = await service.createGoal('user-1', { type: GoalType.LOSE });

    expect(prisma.goal.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          calorieTarget: 1700,
          type: GoalType.LOSE,
        }),
      }),
    );
    expect(result.calorieTarget).toBe(1700);
  });
});
