import { Injectable } from '@nestjs/common';
import { ActivityLevel, Sex } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateDietaryRestrictionsDto } from './dto/update-dietary-restrictions.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class ProfileService {
  constructor(private readonly prisma: PrismaService) {}

  async getProfile(userId: string) {
    const profile = await this.prisma.profile.findUnique({ where: { userId } });
    if (!profile) {
      return null;
    }

    return profile;
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const { sex, age, heightCm, weightKg, activityLevel, conditions } = dto;
    const computedBmr = this.calculateBmr({ sex, age, heightCm, weightKg });
    const computedTdee = this.calculateTdee({ sex, age, heightCm, weightKg, activityLevel });

    return this.prisma.profile.upsert({
      where: { userId },
      create: {
        userId,
        age,
        sex,
        heightCm,
        weightKg,
        activityLevel,
        conditions: conditions ?? [],
        bmr: computedBmr,
        tdee: computedTdee,
      },
      update: {
        age,
        sex,
        heightCm,
        weightKg,
        activityLevel,
        conditions: conditions ?? undefined,
        bmr: computedBmr,
        tdee: computedTdee,
      },
    });
  }

  async updateDietaryRestrictions(userId: string, dto: UpdateDietaryRestrictionsDto) {
    const profile = await this.prisma.profile.findUnique({ where: { userId } });

    return this.prisma.profile.upsert({
      where: { userId },
      create: {
        userId,
        allergies: dto.allergies ?? [],
        dietType: dto.dietType ?? null,
        dislikes: dto.dislikes ?? [],
        cuisinePrefs: dto.cuisinePrefs ?? [],
      },
      update: {
        allergies: dto.allergies ?? profile?.allergies ?? [],
        dietType: dto.dietType ?? profile?.dietType ?? null,
        dislikes: dto.dislikes ?? profile?.dislikes ?? [],
        cuisinePrefs: dto.cuisinePrefs ?? profile?.cuisinePrefs ?? [],
      },
    });
  }

  private calculateBmr(data: {
    sex?: Sex | null;
    age?: number | null;
    heightCm?: number | null;
    weightKg?: number | null;
  }) {
    if (!data.age || !data.heightCm || !data.weightKg) {
      return null;
    }

    let bmr = 10 * data.weightKg + 6.25 * data.heightCm - 5 * data.age;

    if (data.sex === Sex.MALE) {
      bmr += 5;
    } else if (data.sex === Sex.FEMALE) {
      bmr -= 161;
    }

    return Number(bmr.toFixed(2));
  }

  private calculateTdee(data: {
    sex?: Sex | null;
    age?: number | null;
    heightCm?: number | null;
    weightKg?: number | null;
    activityLevel?: ActivityLevel | null;
  }) {
    const bmr = this.calculateBmr(data);
    if (!bmr || !data.activityLevel) {
      return bmr;
    }

    const multipliers: Record<ActivityLevel, number> = {
      [ActivityLevel.SEDENTARY]: 1.2,
      [ActivityLevel.LIGHT]: 1.375,
      [ActivityLevel.MODERATE]: 1.55,
      [ActivityLevel.ACTIVE]: 1.725,
      [ActivityLevel.VERY_ACTIVE]: 1.9,
    };

    return Number((bmr * multipliers[data.activityLevel]).toFixed(2));
  }
}
