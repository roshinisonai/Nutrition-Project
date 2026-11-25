import { ActivityLevel, Sex } from '@prisma/client';
import { ProfileService } from './profile.service';

describe('ProfileService', () => {
  it('calculates bmr and tdee when updating a profile', async () => {
    const prisma = {
      profile: {
        findUnique: jest.fn(),
        upsert: jest.fn().mockResolvedValue({
          userId: 'user-1',
          age: 29,
          sex: Sex.FEMALE,
          heightCm: 165,
          weightKg: 62,
          activityLevel: ActivityLevel.MODERATE,
          conditions: ['none'],
          bmr: 1345.25,
          tdee: 2085.14,
        }),
      },
    };

    const service = new ProfileService(prisma as any);

    const result = await service.updateProfile('user-1', {
      age: 29,
      sex: Sex.FEMALE,
      heightCm: 165,
      weightKg: 62,
      activityLevel: ActivityLevel.MODERATE,
      conditions: ['none'],
    });

    expect(prisma.profile.upsert).toHaveBeenCalled();
    expect(result.bmr).toBeCloseTo(1345.25);
    expect(result.tdee).toBeCloseTo(2085.14);
  });
});
