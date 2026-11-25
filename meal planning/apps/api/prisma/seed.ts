import { PrismaClient } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

const FOOD_NAMES = [
  'Apple', 'Banana', 'Spinach', 'Broccoli', 'Salmon', 'Chicken Breast', 'Brown Rice',
  'Greek Yogurt', 'Oats', 'Avocado', 'Eggs', 'Almonds', 'Sweet Potato', 'Quinoa',
  'Lentils', 'Cottage Cheese', 'Turkey', 'Tofu', 'Bell Pepper', 'Tomato', 'Cucumber',
  'Blueberries', 'Chickpeas', 'Sardines', 'Rice Cakes', 'Whole Wheat Bread', 'Walnuts',
  'Mango', 'Pineapple', 'Kiwi', 'Milk', 'Cottage Cheese', 'Shrimp', 'Beef', 'Black Beans',
  'Edamame', 'Kale', 'Cauliflower', 'Carrots', 'Garlic', 'Olive Oil', 'Peanut Butter',
  'Cinnamon', 'Chia Seeds', 'Flax Seeds', 'Hummus', 'Cinnamon Oatmeal', 'Rice', 'Potato',
  'Orange', 'Pear', 'Strawberries', 'Raspberries', 'Pumpkin Seeds', 'Turkey Breast',
  'Lean Ground Beef', 'Tuna', 'Yogurt', 'Berries Mix', 'Roasted Chickpeas', 'Grapes'
];

async function main() {
  const passwordHash = await argon2.hash('admin123');

  const admin = await prisma.user.upsert({
    where: { email: 'admin@nutriagent.dev' },
    update: {},
    create: {
      email: 'admin@nutriagent.dev',
      username: 'admin',
      passwordHash,
      role: 'ADMIN',
      isVerified: true,
    },
  });

  const nutritionists = await Promise.all(
    ['nutritionist1@nutriagent.dev', 'nutritionist2@nutriagent.dev'].map(async (email, index) =>
      prisma.user.upsert({
        where: { email },
        update: {},
        create: {
          email,
          username: `nutritionist${index + 1}`,
          passwordHash,
          role: 'NUTRITIONIST',
          isVerified: true,
        },
      }),
    ),
  );

  const users = await Promise.all(
    ['user1@nutriagent.dev', 'user2@nutriagent.dev', 'user3@nutriagent.dev', 'user4@nutriagent.dev', 'user5@nutriagent.dev'].map(
      async (email, index) =>
        prisma.user.upsert({
          where: { email },
          update: {},
          create: {
            email,
            username: `user${index + 1}`,
            passwordHash,
            role: 'USER',
            isVerified: true,
          },
        }),
    ),
  );

  for (const nutritionist of nutritionists) {
    for (const user of users.slice(0, 3)) {
      await prisma.nutritionistAssignment.upsert({
        where: {
          nutritionistId_userId: {
            nutritionistId: nutritionist.id,
            userId: user.id,
          },
        },
        update: {},
        create: {
          nutritionistId: nutritionist.id,
          userId: user.id,
          status: 'ACTIVE',
        },
      });
    }
  }

  for (const [index, foodName] of FOOD_NAMES.entries()) {
    await prisma.food.upsert({
      where: { id: `seed-food-${index + 1}` },
      update: {},
      create: {
        id: `seed-food-${index + 1}`,
        name: foodName,
        calories: 40 + (index % 8) * 15,
        protein: (index % 5) * 2.5,
        carbs: (index % 7) * 3,
        fat: (index % 4) * 1.75,
        fiber: (index % 6) * 0.8,
        servingSize: 100,
        servingUnit: 'g',
        category: index % 2 === 0 ? 'protein' : 'vegetable',
        micronutrients: {
          vitaminC: 10 + index,
          iron: 1 + (index % 3),
          calcium: 20 + (index % 5) * 5,
        },
      },
    });
  }

  for (let index = 0; index < 20; index++) {
    const author = users[index % users.length];
    const recipeTitle = `Recipe ${index + 1}`;

    await prisma.recipe.upsert({
      where: { id: `seed-recipe-${index + 1}` },
      update: {},
      create: {
        id: `seed-recipe-${index + 1}`,
        authorId: author.id,
        title: recipeTitle,
        ingredients: [
          { name: 'ingredient-a', quantity: 100, unit: 'g' },
          { name: 'ingredient-b', quantity: 50, unit: 'g' },
        ],
        steps: [`Step 1: Prepare ingredient ${index + 1}`, `Step 2: Cook and season`, `Step 3: Serve`],
        nutrition: {
          calories: 420 + index * 7,
          protein: 28 + index,
          carbs: 40 + index,
          fat: 12 + (index % 4),
        },
        tags: ['high-protein', 'easy', 'demo'],
        status: 'PUBLISHED',
      },
    });
  }

  await prisma.profile.upsert({
    where: { userId: users[0].id },
    update: {},
    create: {
      userId: users[0].id,
      age: 29,
      sex: 'FEMALE',
      heightCm: 165,
      weightKg: 62,
      activityLevel: 'MODERATE',
      conditions: ['none'],
      allergies: ['peanuts'],
      dislikes: ['mushrooms'],
      dietType: 'balanced',
      cuisinePrefs: ['Mediterranean', 'Asian'],
      bmr: 1420,
      tdee: 2100,
    },
  });

  await prisma.goal.upsert({
    where: { id: 'seed-goal-1' },
    update: {},
    create: {
      id: 'seed-goal-1',
      userId: users[0].id,
      type: 'LOSE',
      targetWeight: 60,
      calorieTarget: 1900,
      macroTargets: { protein: 130, carbs: 220, fat: 60 },
      startDate: new Date(),
      endDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 90),
      status: 'ACTIVE',
    },
  });

  console.log('Seeded admin, nutritionists, users, foods, and recipes.');
}

main()
  .catch((error) => {
    console.error('Seed failed');
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
