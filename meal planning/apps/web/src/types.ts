export type PageKey =
  | 'Home'
  | 'Login'
  | 'Overview'
  | 'Food log'
  | 'Meal plans'
  | 'Progress'
  | 'Grocery'
  | 'Coach'
  | 'Recipes'
  | 'Reminders'
  | 'Wearables'
  | 'Profile'
  | 'Reviews'
  | 'Admin';

export type Meal = {
  id: string;
  name: string;
  category: string;
  quantity: string;
  date?: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

export type MealDraft = Omit<Meal, 'id' | 'date' | 'calories' | 'protein' | 'carbs' | 'fat'> & {
  date: string;
  calories: string;
  protein: string;
  carbs: string;
  fat: string;
};

export type NutritionTotals = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

export type NotificationItem = {
  title: string;
  detail: string;
  read: boolean;
};

export const navigation: { group: string; pages: PageKey[] }[] = [
  { group: 'MY NUTRITION', pages: ['Home', 'Overview', 'Food log', 'Meal plans', 'Grocery'] },
  { group: 'WELLNESS', pages: ['Progress', 'Coach', 'Recipes', 'Reminders', 'Wearables'] },
  { group: 'ACCOUNT', pages: ['Profile', 'Reviews', 'Admin'] },
];

export const pagePaths: Record<PageKey, string> = {
  Home: '/',
  Login: '/login',
  Overview: '/overview',
  'Food log': '/food-log',
  'Meal plans': '/meal-plans',
  Progress: '/progress',
  Grocery: '/grocery',
  Coach: '/ai-coach',
  Recipes: '/recipes',
  Reminders: '/reminders',
  Wearables: '/wearables',
  Profile: '/profile',
  Reviews: '/reviews',
  Admin: '/admin',
};

export function pageFromPath(pathname: string): PageKey | null {
  return Object.entries(pagePaths).find(([, path]) => path === pathname)?.[0] as PageKey | undefined ?? null;
}

export function navGlyph(page: PageKey) {
  const glyphs: Record<PageKey, string> = {
    Home: '⌂',
    Login: '↪',
    Overview: '◫',
    'Food log': '◉',
    'Meal plans': '▦',
    Progress: '⌁',
    Grocery: '▤',
    Coach: '◌',
    Recipes: '♧',
    Reminders: '◷',
    Wearables: '⌖',
    Profile: '○',
    Reviews: '✓',
    Admin: '⚙',
  };
  return glyphs[page];
}
