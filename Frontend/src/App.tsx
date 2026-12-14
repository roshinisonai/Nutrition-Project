import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Button } from './components/Button';
import { Card } from './components/Card';
import { FoodEntryForm } from './components/FoodEntryForm';
import { MealCard } from './components/MealCard';
import { Navbar } from './components/Navbar';
import { ProgressCard } from './components/ProgressCard';
import { Sidebar } from './components/Sidebar';
import { Meal, MealDraft, NotificationItem, NutritionTotals, PageKey, pageFromPath, pagePaths } from './types';

const initialMeals = [
  { id: 'meal-breakfast', name: 'Protein oats bowl', category: 'Breakfast', calories: 420, protein: 32, carbs: 42, fat: 12, quantity: '1 bowl' },
  { id: 'meal-lunch', name: 'Chicken grain salad', category: 'Lunch', calories: 640, protein: 46, carbs: 55, fat: 18, quantity: '1 serving' },
  { id: 'meal-dinner', name: 'Salmon + greens', category: 'Dinner', calories: 710, protein: 41, carbs: 28, fat: 25, quantity: '1 serving' },
];

const initialGroceries = [
  { name: 'Rolled oats', amount: '500 g', category: 'Pantry', checked: false },
  { name: 'Chicken breast', amount: '600 g', category: 'Meat & fish', checked: false },
  { name: 'Salmon fillets', amount: '2 pieces', category: 'Meat & fish', checked: true },
  { name: 'Baby spinach', amount: '1 bag', category: 'Produce', checked: false },
  { name: 'Blueberries', amount: '250 g', category: 'Produce', checked: false },
];

const additionalGroceries = [
  { name: 'Greek yogurt', amount: '500 g', category: 'Dairy', checked: false },
  { name: 'Eggs', amount: '6 pieces', category: 'Dairy', checked: false },
  { name: 'Bananas', amount: '6 pieces', category: 'Produce', checked: false },
  { name: 'Avocados', amount: '2 pieces', category: 'Produce', checked: false },
  { name: 'Brown rice', amount: '500 g', category: 'Pantry', checked: false },
  { name: 'Chickpeas', amount: '2 cans', category: 'Pantry', checked: false },
  { name: 'Broccoli', amount: '2 heads', category: 'Produce', checked: false },
  { name: 'Lemons', amount: '3 pieces', category: 'Produce', checked: false },
];

const recipes = [
  { name: 'Mediterranean quinoa bowl', description: 'Cucumber, tomato, chickpeas & lemon tahini', calories: 485, protein: 24, carbs: 58, fat: 17, minutes: 25, difficulty: 'Easy', ingredients: ['Quinoa', 'Chickpeas', 'Cucumber', 'Tomato', 'Tahini', 'Lemon'], tags: ['Vegetarian', 'High fiber', 'Lunch'], artLabel: 'FRESH & COLORFUL', image: '/recipes/mediterranean-quinoa-bowl.jpg' },
  { name: 'Ginger salmon plate', description: 'Roasted salmon with greens and brown rice', calories: 560, protein: 42, carbs: 46, fat: 20, minutes: 30, difficulty: 'Easy', ingredients: ['Salmon', 'Brown rice', 'Broccoli', 'Ginger', 'Lime'], tags: ['High protein', 'Gluten free', 'Dinner'], artLabel: 'BALANCED FAVORITE', image: '/recipes/ginger-salmon.jpg' },
  { name: 'Smoky lentil soup', description: 'Comforting red lentils with warming spices', calories: 390, protein: 21, carbs: 54, fat: 8, minutes: 35, difficulty: 'Easy', ingredients: ['Red lentils', 'Carrot', 'Tomato', 'Vegetable stock', 'Smoked paprika'], tags: ['Vegan', 'High fiber', 'Lunch', 'Quick Meals'], artLabel: 'WARM & COMFORTING', image: '/recipes/smoky-lentil-soup.jpg' },
  { name: 'Avocado toast with soft egg', description: 'Sourdough, creamy avocado, a jammy egg & chili flakes', calories: 365, protein: 19, carbs: 34, fat: 17, minutes: 15, difficulty: 'Easy', ingredients: ['Sourdough bread', 'Avocado', 'Egg', 'Chili flakes', 'Lemon'], tags: ['Vegetarian', 'High protein', 'Breakfast', 'Quick Meals'], artLabel: 'A BRIGHT START', image: '/recipes/avocado-egg-toast.jpg' },
  { name: 'Pomegranate avocado salad', description: 'Tender greens, avocado, pomegranate & toasted seeds', calories: 420, protein: 15, carbs: 38, fat: 25, minutes: 20, difficulty: 'Easy', ingredients: ['Mixed greens', 'Avocado', 'Pomegranate', 'Pumpkin seeds', 'Lemon'], tags: ['Vegan', 'High fiber', 'Lunch'], artLabel: 'FRESH & NOURISHING', image: '/recipes/pomegranate-avocado-salad.jpg' },
  { name: 'Strawberry yogurt pots', description: 'Creamy yogurt layered with fresh strawberries', calories: 285, protein: 20, carbs: 34, fat: 7, minutes: 10, difficulty: 'Easy', ingredients: ['Greek yogurt', 'Strawberries', 'Rolled oats', 'Chia seeds'], tags: ['Vegetarian', 'High protein', 'Breakfast', 'Healthy Snacks'], artLabel: 'A LITTLE BRIGHTER', image: '/recipes/strawberry-yogurt-pots.jpg' },
  { name: 'Cilantro lime steak tacos', description: 'Sizzling steak, fresh cilantro, radish & a squeeze of lime', calories: 510, protein: 34, carbs: 42, fat: 21, minutes: 25, difficulty: 'Easy', ingredients: ['Lean steak', 'Corn tortillas', 'Cilantro', 'Radish', 'Lime'], tags: ['High protein', 'Gluten free', 'Dinner', 'Quick Meals'], artLabel: 'WEEKDAY FAVORITE', image: '/recipes/cilantro-steak-tacos.jpg' },
  { name: 'Berry almond yogurt bowl', description: 'Greek yogurt, juicy berries, toasted almonds & honey', calories: 320, protein: 23, carbs: 36, fat: 10, minutes: 8, difficulty: 'Easy', ingredients: ['Greek yogurt', 'Blueberries', 'Strawberries', 'Almonds', 'Honey'], tags: ['Vegetarian', 'High protein', 'Breakfast', 'Healthy Snacks', 'Quick Meals'], artLabel: 'A SIMPLE START', image: '/recipes/berry-yogurt-bowl.jpg' },
  { name: 'Sweet potato chickpea curry', description: 'Creamy coconut curry with chickpeas and tender sweet potato', calories: 445, protein: 17, carbs: 63, fat: 14, minutes: 30, difficulty: 'Easy', ingredients: ['Chickpeas', 'Sweet potato', 'Light coconut milk', 'Tomato', 'Spinach', 'Curry powder'], tags: ['Vegan', 'Vegetarian', 'High fiber', 'Dinner'], artLabel: 'COMFORT IN A BOWL', image: '/recipes/sweet-potato-chickpea-curry.jpg' },
  { name: 'Crispy tofu quinoa bowl', description: 'Golden tofu, quinoa, crunchy vegetables & sesame-lime dressing', calories: 475, protein: 26, carbs: 52, fat: 18, minutes: 25, difficulty: 'Easy', ingredients: ['Firm tofu', 'Quinoa', 'Cucumber', 'Carrot', 'Sesame seeds', 'Lime'], tags: ['Vegan', 'Vegetarian', 'High protein', 'Lunch'], artLabel: 'PLANT-POWERED', image: '/recipes/crispy-tofu-quinoa-bowl.jpg' },
  { name: 'Lemon herb chicken plate', description: 'Herb-roasted chicken with broccoli and fluffy brown rice', calories: 520, protein: 43, carbs: 48, fat: 15, minutes: 30, difficulty: 'Easy', ingredients: ['Chicken breast', 'Brown rice', 'Broccoli', 'Lemon', 'Parsley', 'Olive oil'], tags: ['High protein', 'Gluten free', 'Dinner'], artLabel: 'A BALANCED CLASSIC', image: '/recipes/lemon-herb-chicken.jpg' },
  { name: 'Black bean avocado tacos', description: 'Smoky black beans, avocado, cabbage & fresh lime in warm tortillas', calories: 405, protein: 18, carbs: 57, fat: 13, minutes: 20, difficulty: 'Easy', ingredients: ['Black beans', 'Corn tortillas', 'Avocado', 'Red cabbage', 'Lime', 'Cumin'], tags: ['Vegan', 'Vegetarian', 'High fiber', 'Lunch', 'Quick Meals'], artLabel: 'FRESH & SATISFYING', image: '/recipes/black-bean-avocado-tacos.jpg' },
  { name: 'Egg and spinach breakfast wrap', description: 'Soft eggs, spinach and feta wrapped in a warm whole-grain tortilla', calories: 340, protein: 22, carbs: 31, fat: 14, minutes: 12, difficulty: 'Easy', ingredients: ['Eggs', 'Spinach', 'Feta', 'Whole-grain tortilla', 'Tomato'], tags: ['Vegetarian', 'High protein', 'Breakfast', 'Quick Meals'], artLabel: 'A SAVORY START', image: '/recipes/golden-spinach-egg-breakfast-wrap.png' },
  { name: 'Sesame chicken rice bowl', description: 'Tender chicken, brown rice and crunchy vegetables with sesame dressing', calories: 535, protein: 39, carbs: 58, fat: 16, minutes: 28, difficulty: 'Easy', ingredients: ['Chicken breast', 'Brown rice', 'Carrot', 'Cucumber', 'Sesame seeds', 'Soy sauce'], tags: ['High protein', 'Lunch', 'Dinner'], artLabel: 'CRUNCHY & BALANCED', image: '/recipes/sesame-chicken-rice-bowl.jpg' },
  { name: 'Mango chia pudding', description: 'Creamy chia pudding topped with mango, coconut and toasted seeds', calories: 295, protein: 9, carbs: 42, fat: 11, minutes: 10, difficulty: 'Easy', ingredients: ['Chia seeds', 'Oat milk', 'Mango', 'Coconut yogurt', 'Pumpkin seeds'], tags: ['Vegan', 'Healthy Snacks', 'Breakfast', 'Quick Meals'], artLabel: 'TROPICAL & CREAMY', image: '/recipes/mango-chia-pudding-delight.png' },
  { name: 'Caprese chickpea salad', description: 'Chickpeas, tomato, mozzarella and basil with a light balsamic dressing', calories: 410, protein: 21, carbs: 44, fat: 17, minutes: 15, difficulty: 'Easy', ingredients: ['Chickpeas', 'Cherry tomato', 'Mozzarella', 'Basil', 'Balsamic vinegar'], tags: ['Vegetarian', 'High fiber', 'Lunch', 'Quick Meals'], artLabel: 'FRESH & HERBY', image: '/recipes/caprese-chickpea-salad-bowl.png' },
  { name: 'Turkey avocado wrap', description: 'Lean turkey, avocado and fresh vegetables in a whole-grain wrap', calories: 385, protein: 30, carbs: 36, fat: 14, minutes: 10, difficulty: 'Easy', ingredients: ['Turkey breast', 'Avocado', 'Whole-grain tortilla', 'Spinach', 'Tomato'], tags: ['High protein', 'Lunch', 'Quick Meals'], artLabel: 'EASY EVERYDAY LUNCH', image: '/recipes/turkey-avocado-wraps.png' },
  { name: 'Zucchini pesto noodles', description: 'Zucchini noodles with basil pesto, cherry tomatoes and parmesan', calories: 325, protein: 14, carbs: 29, fat: 18, minutes: 18, difficulty: 'Easy', ingredients: ['Zucchini', 'Basil pesto', 'Cherry tomato', 'Parmesan', 'Pine nuts'], tags: ['Vegetarian', 'Low carb', 'Lunch', 'Dinner', 'Quick Meals'], artLabel: 'LIGHT & FRESH', image: '/recipes/pesto-zoodles.jpg' },
];

const weeklyBars = [62, 78, 71, 91, 84, 96, 82];
const homeRise = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.48, ease: 'easeOut' as const } },
};
const buttonMotion = { type: 'spring' as const, stiffness: 390, damping: 26 };

function readSavedState<T>(key: string, fallback: T): T {
  try {
    const value = window.localStorage.getItem(`nutriagent:${key}`);
    return value === null ? fallback : JSON.parse(value) as T;
  } catch (error) {
    console.error(`Unable to load NutriAgent ${key} from local storage.`, error);
    return fallback;
  }
}

function localDateValue() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

function emptyMealDraft(): MealDraft {
  return { name: '', category: 'Breakfast', quantity: '1 serving', date: localDateValue(), calories: '0', protein: '0', carbs: '0', fat: '0' };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export default function App() {
  const location = useLocation();
  const routerNavigate = useNavigate();
  const page = pageFromPath(location.pathname) ?? 'Home';
  function setPage(nextPage: PageKey) {
    routerNavigate(pagePaths[nextPage]);
  }
  const [darkMode, setDarkMode] = useState(() => readSavedState('theme', false));
  const [meals, setMeals] = useState<Meal[]>(() => readSavedState<Meal[]>('food-log', initialMeals).map((meal) => ({ ...meal, date: meal.date ?? localDateValue() })));
  const [groceries, setGroceries] = useState<GroceryItem[]>(() => {
    const savedGroceries = readSavedState<GroceryItem[] | null>('groceries', null);
    if (!savedGroceries) return [...initialGroceries, ...additionalGroceries];
    if (readSavedState('grocery-seed-version', 0) >= 1) return savedGroceries;

    const existingNames = new Set(savedGroceries.map((item) => item.name.trim().toLowerCase()));
    return [...savedGroceries, ...additionalGroceries.filter((item) => !existingNames.has(item.name.toLowerCase()))];
  });
  const [newGrocery, setNewGrocery] = useState('');
  const [savedRecipes, setSavedRecipes] = useState<string[]>(() => readSavedState('saved-recipes', [
    'Mediterranean quinoa bowl',
    'Smoky lentil soup',
  ]));
  const [reminders, setReminders] = useState<Reminder[]>(() => readSavedState('reminders', [
    { name: 'Log lunch', time: '1:00 PM', enabled: true },
    { name: 'Water break', time: '3:30 PM', enabled: true },
    { name: 'Weekly weigh-in', time: 'Tomorrow, 7:30 AM', enabled: false },
  ]));
  const [waterGlasses, setWaterGlasses] = useState(() => readSavedState('water-glasses', 5));
  const [notice, setNotice] = useState('');
  const [profileSaved, setProfileSaved] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => readSavedState('notifications', [
    { title: 'Your meal plan is ready.', detail: 'A flexible plan is available to explore.', read: false },
    { title: 'Hydration check-in', detail: 'You have logged 5 of 8 glasses today.', read: false },
    { title: 'Nice steady progress', detail: 'Your food and water logs are saved on this device.', read: false },
  ]));
  const [profile, setProfile] = useState<ProfileData>(() => {
    const savedProfile = readSavedState<ProfileData>('profile', {
      name: 'Roshini', age: '31', height: '165', weight: '68.4', activity: 'MODERATE',
      goal: 'MAINTAIN', diet: 'Balanced', allergies: 'Peanuts', avoid: '', calorieGoal: '2000',
    });
    return savedProfile.name === 'Vagdhevi' ? { ...savedProfile, name: 'Roshini' } : savedProfile;
  });
  const [chatInput, setChatInput] = useState('');
  const [coachTyping, setCoachTyping] = useState(false);
  const [messages, setMessages] = useState<Message[]>(() => readSavedState('coach-messages', [
    { from: 'coach', text: 'Good morning! You’re building a steady rhythm. Would you like a meal idea, a protein tip, or help with hydration?' },
  ]));

  useEffect(() => {
    const values: Record<string, unknown> = {
      theme: darkMode,
      'food-log': meals,
      groceries,
      'grocery-seed-version': 1,
      'saved-recipes': savedRecipes,
      reminders,
      'water-glasses': waterGlasses,
      'coach-messages': messages,
      profile,
      notifications,
    };
    try {
      Object.entries(values).forEach(([key, value]) => window.localStorage.setItem(`nutriagent:${key}`, JSON.stringify(value)));
    } catch (error) {
      console.error('Unable to save NutriAgent demo data to local storage.', error);
      setNotice('Your latest changes could not be saved on this device.');
    }
  }, [darkMode, meals, groceries, savedRecipes, reminders, waterGlasses, messages, profile, notifications]);

  const calorieGoal = Math.max(800, Number(profile.calorieGoal) || 2000);
  const totals = useMemo(() => meals.reduce(
    (sum, meal) => ({
      calories: sum.calories + meal.calories,
      protein: sum.protein + meal.protein,
      carbs: sum.carbs + meal.carbs,
      fat: sum.fat + meal.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  ), [meals]);

  function showNotice(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 2600);
  }

  function logFood(meal: Meal) {
    setMeals((current) => [...current, meal]);
    showNotice('Meal added to today’s food log.');
  }

  function addGrocery(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = newGrocery.trim();
    if (!name) return;
    setGroceries((items) => [...items, { name, amount: '1 item', category: 'Added by you', checked: false }]);
    setNewGrocery('');
    showNotice('Item added to your grocery list.');
  }

  function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = chatInput.trim();
    if (!text) return;
    setMessages((current) => [...current, { from: 'you', text, timestamp: new Date().toISOString() }]);
    setChatInput('');
    setCoachTyping(true);
    window.setTimeout(() => {
      const lowerText = text.toLowerCase();
      const reply = lowerText.includes('protein')
        ? 'Try adding Greek yogurt, eggs, beans, tofu, or lentils to a meal. Pairing a protein source with foods you already enjoy can make the change feel easy.'
        : lowerText.includes('water') || lowerText.includes('drink')
          ? 'A glass of water with meals and keeping a bottle nearby are simple reminders. Hydration needs vary, so use thirst and your clinician’s advice as a guide.'
          : lowerText.includes('snack')
            ? 'For a satisfying snack, try fruit with yogurt, hummus with vegetables, or a handful of nuts. Choose an option that fits your preferences and allergies.'
            : 'For dinner, build a flexible plate with a protein you enjoy, vegetables, and a grain or starchy food. Your preferences and appetite can guide the portions.';
      setMessages((current) => [...current, { from: 'coach', text: reply }]);
      setCoachTyping(false);
    }, 700);
  }

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setProfile({
      name: String(formData.get('name') ?? ''),
      age: String(formData.get('age') ?? ''),
      height: String(formData.get('height') ?? ''),
      weight: String(formData.get('weight') ?? ''),
      activity: String(formData.get('activity') ?? ''),
      goal: String(formData.get('goal') ?? ''),
      diet: String(formData.get('diet') ?? ''),
      allergies: String(formData.get('allergies') ?? ''),
      avoid: String(formData.get('avoid') ?? ''),
      calorieGoal: String(formData.get('calorieGoal') ?? ''),
    });
    setProfileSaved(true);
    showNotice('Profile changes saved.');
  }

  function toggleGrocery(index: number) {
    setGroceries((items) => items.map((item, itemIndex) => itemIndex === index ? { ...item, checked: !item.checked } : item));
  }

  function removeGrocery(index: number) {
    setGroceries((items) => items.filter((_, itemIndex) => itemIndex !== index));
    showNotice('Grocery item removed.');
  }

  function clearPurchasedGroceries() {
    setGroceries((items) => items.filter((item) => !item.checked));
    showNotice('Purchased items cleared.');
  }

  function generateGroceries() {
    const ingredients = ['Oats', 'Bananas', 'Greek Yogurt', 'Berries', 'Chicken Breast', 'Brown Rice', 'Spinach', 'Almonds', 'Apples', 'Peanut Butter'];
    setGroceries((current) => {
      const existingNames = new Set(current.map((item) => item.name.toLowerCase()));
      return [...current, ...ingredients
        .filter((name) => !existingNames.has(name.toLowerCase()))
        .map((name) => ({ name, amount: '1 item', category: 'From your meal plan', checked: false }))];
    });
    showNotice('Meal-plan ingredients added to your grocery list.');
  }

  function toggleReminder(index: number) {
    setReminders((items) => items.map((item, itemIndex) => itemIndex === index ? { ...item, enabled: !item.enabled } : item));
  }

  function addReminder(reminder: Reminder) {
    setReminders((items) => [...items, reminder]);
    showNotice('Reminder added.');
  }

  function updateReminder(index: number, reminder: Reminder) {
    setReminders((items) => items.map((item, itemIndex) => itemIndex === index ? reminder : item));
    showNotice('Reminder updated.');
  }

  function deleteReminder(index: number) {
    setReminders((items) => items.filter((_, itemIndex) => itemIndex !== index));
    showNotice('Reminder removed.');
  }

  function updateMeal(updatedMeal: Meal) {
    setMeals((current) => current.map((meal) => meal.id === updatedMeal.id ? updatedMeal : meal));
    showNotice('Food entry updated.');
  }

  function deleteMeal(id: string) {
    setMeals((current) => current.filter((meal) => meal.id !== id));
    showNotice('Food entry removed.');
  }

  function addRecipeToMealPlan(recipe: Recipe) {
    setMeals((current) => [...current, {
      id: `meal-${Date.now()}`,
      name: recipe.name,
      category: 'Lunch',
      quantity: '1 serving',
      date: localDateValue(),
      calories: recipe.calories,
      protein: recipe.protein,
      carbs: recipe.carbs,
      fat: recipe.fat,
    }]);
    showNotice(`${recipe.name} added to today’s plan.`);
  }

  function logPlannedMeal(meal: Meal) {
    setMeals((current) => [...current, { ...meal, id: `meal-${Date.now()}`, date: meal.date ?? localDateValue() }]);
    showNotice(`${meal.name} added to your food log.`);
  }

  function addWater() {
    setWaterGlasses((current) => Math.min(current + 1, 20));
    showNotice('Water added to today’s total.');
  }

  if (page === 'Login') {
    return <Routes>
      <Route path="/login" element={<Login onBack={() => setPage('Home')} onAuthenticated={() => setPage('Overview')} onDemo={() => setPage('Overview')} />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>;
  }

  return (
    <div className={darkMode ? 'app-shell dark-theme' : 'app-shell'}>
      <Sidebar page={page} name={profile.name} onNavigate={setPage} />

      <main className="content">
        <Navbar
          page={page}
          darkMode={darkMode}
          notificationsOpen={notificationsOpen}
          notifications={notifications}
          waterGlasses={waterGlasses}
          onToggleTheme={() => setDarkMode((enabled) => !enabled)}
          onToggleNotifications={() => {
            setNotificationsOpen((open) => !open);
            setNotifications((items) => items.map((item) => ({ ...item, read: true })));
          }}
          onSetNotificationsRead={(read) => setNotifications((items) => items.map((item) => ({ ...item, read })))}
          onCloseNotifications={() => setNotificationsOpen(false)}
          onNavigate={setPage}
        />
        {notice && <div className="toast" role="status">{notice}</div>}
        <div className="page-content">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              className="route-transition"
              key={location.pathname}
              initial={{ opacity: 0, y: 9 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
            >
              <Routes>
                <Route path="/" element={<Home navigate={setPage} totals={totals} waterGlasses={waterGlasses} addWater={addWater} calorieGoal={calorieGoal} />} />
                <Route path="/overview" element={<Dashboard totals={totals} meals={meals} weeklyBars={weeklyBars} navigate={setPage} waterGlasses={waterGlasses} addWater={addWater} name={profile.name} calorieGoal={calorieGoal} />} />
                <Route path="/food-log" element={<FoodLog meals={meals} submit={logFood} onUpdate={updateMeal} onDelete={deleteMeal} calorieGoal={calorieGoal} />} />
                <Route path="/meal-plans" element={<MealPlans meals={meals} totals={totals} notify={showNotice} navigate={setPage} logMeal={logPlannedMeal} generateGroceries={generateGroceries} />} />
                <Route path="/progress" element={<Progress weeklyBars={weeklyBars} totals={totals} waterGlasses={waterGlasses} calorieGoal={calorieGoal} />} />
                <Route path="/grocery" element={<Grocery groceries={groceries} toggle={toggleGrocery} remove={removeGrocery} clearPurchased={clearPurchasedGroceries} generate={generateGroceries} newGrocery={newGrocery} setNewGrocery={setNewGrocery} submit={addGrocery} />} />
                <Route path="/ai-coach" element={<Coach messages={messages} chatInput={chatInput} setChatInput={setChatInput} submit={sendMessage} typing={coachTyping} />} />
                <Route path="/recipes" element={<Recipes saved={savedRecipes} toggleSave={(name) => setSavedRecipes((current) => current.includes(name) ? current.filter((item) => item !== name) : [...current, name])} addToPlan={addRecipeToMealPlan} />} />
                <Route path="/reminders" element={<Reminders reminders={reminders} toggle={toggleReminder} add={addReminder} update={updateReminder} remove={deleteReminder} />} />
                <Route path="/profile" element={<Profile submit={saveProfile} saved={profileSaved} profile={profile} />} />
                <Route path="/wearables" element={<Wearables notify={showNotice} />} />
                <Route path="/reviews" element={<Reviews notify={showNotice} />} />
                <Route path="/admin" element={<Admin notify={showNotice} />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </motion.div>
          </AnimatePresence>
        </div>
        <footer className="page-footer"><span>NutriAgent</span><span>Personalized nutrition, made practical.</span><span>For wellness support · Not medical advice</span></footer>
      </main>
    </div>
  );
}

function Home({ navigate, totals, waterGlasses, addWater, calorieGoal }: { navigate: (page: PageKey) => void; totals: NutritionTotals; waterGlasses: number; addWater: () => void; calorieGoal: number }) {
  const [selectedPlanItem, setSelectedPlanItem] = useState<string | null>(null);
  const [replacementFood, setReplacementFood] = useState('');
  const [planMessage, setPlanMessage] = useState('');
  const [planItems, setPlanItems] = useState([
    { id: 'breakfast', label: 'Breakfast', icon: '🥣', time: '8:00 AM', foods: ['Protein oats bowl', 'Greek yogurt with berries'] },
    { id: 'fruit', label: 'Fruit', icon: '🍓', time: '10:30 AM', foods: ['Apple with almond butter', 'Fresh strawberries'] },
    { id: 'lunch', label: 'Lunch', icon: '🥗', time: '1:00 PM', foods: ['Chicken grain salad', 'Cucumber and hummus'] },
    { id: 'snack', label: 'Snack', icon: '🥜', time: '4:00 PM', foods: ['A handful of almonds', 'Whole-grain crackers'] },
    { id: 'dinner', label: 'Dinner', icon: '🐟', time: '7:00 PM', foods: ['Salmon + greens', 'Roasted sweet potato'] },
    { id: 'after-dinner', label: 'After-dinner snack', icon: '🌙', time: '8:30 PM', foods: ['Greek yogurt with kiwi', 'Warm herbal tea'] },
  ]);
  const selectedItem = planItems.find((item) => item.id === selectedPlanItem);

  function selectPlanItem(id: string) {
    setSelectedPlanItem(id);
    setReplacementFood(planItems.find((item) => item.id === id)?.foods[0] ?? '');
    setPlanMessage('');
  }

  function runMealCommand(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const food = replacementFood.trim();
    if (!selectedPlanItem || !food) return;
    setPlanItems((items) => items.map((item) => item.id === selectedPlanItem
      ? { ...item, foods: [food, ...item.foods.slice(1)] }
      : item));
    setReplacementFood(food);
    setPlanMessage(`${selectedItem?.label} updated to ${food}.`);
  }

  const nutritionCards = [
    { label: 'Calories', value: totals.calories.toLocaleString(), goal: `${calorieGoal.toLocaleString()} kcal`, progress: Math.min(Math.round(totals.calories / calorieGoal * 100), 100), icon: '◒' },
    { label: 'Protein', value: `${totals.protein} g`, goal: '120 g', progress: Math.min(Math.round(totals.protein / 120 * 100), 100), icon: '⌁' },
    { label: 'Carbohydrates', value: `${totals.carbs} g`, goal: '220 g', progress: Math.min(Math.round(totals.carbs / 220 * 100), 100), icon: '◈' },
    { label: 'Water', value: `${waterGlasses} glasses`, goal: '8 glasses', progress: Math.min(Math.round(waterGlasses / 8 * 100), 100), icon: '⌇' },
  ];

  return (
    <div className="home-page">
      <motion.section
        className="home-hero"
        initial="hidden"
        animate="visible"
        variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.11, delayChildren: 0.08 } } }}
      >
        <div className="home-vfx" aria-hidden="true">
          <span className="home-vfx-blob home-vfx-blob-one" />
          <span className="home-vfx-blob home-vfx-blob-two" />
          <span className="home-vfx-blob home-vfx-blob-three" />
          <span className="home-vfx-particle home-vfx-particle-one" />
          <span className="home-vfx-particle home-vfx-particle-two" />
          <span className="home-vfx-particle home-vfx-particle-three" />
          <span className="home-vfx-particle home-vfx-particle-four" />
          <span className="home-vfx-particle home-vfx-particle-five" />
        </div>
        <motion.div className="home-hero-copy" variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.1 } } }}>
          <motion.span className="home-kicker" variants={homeRise}><span className="home-kicker-dot" /> PERSONALIZED NUTRITION</motion.span>
          <motion.h1 variants={homeRise}>Feel good about<br /><em>what comes next.</em></motion.h1>
          <motion.p className="home-hero-subtitle" variants={homeRise}>Build healthy habits with a plan shaped around your life.</motion.p>
          <motion.div className="home-actions" variants={homeRise}>
            <motion.button className="primary-btn" onClick={() => navigate('Overview')} whileHover={{ y: -3, scale: 1.025 }} whileTap={{ scale: .98 }} transition={buttonMotion}>Get started <span>→</span></motion.button>
            <motion.button className="secondary-btn home-explore-btn" onClick={() => navigate('Meal plans')} whileHover={{ y: -3, scale: 1.02 }} whileTap={{ scale: .98 }} transition={buttonMotion}>Explore meal planning</motion.button>
          </motion.div>
          <motion.div className="home-hero-note" variants={homeRise}><span aria-hidden="true">✳</span> A thoughtful plan for your everyday.</motion.div>
        </motion.div>
        <motion.div className={`home-visual${selectedItem ? ' has-plan-selection' : ''}`} aria-label="Today's six-meal plan" variants={{ hidden: { opacity: 0, y: 16, scale: .98 }, visible: { opacity: 1, y: 0, scale: 1 } }} transition={{ duration: .65, ease: 'easeOut' }}>
          <motion.div className="home-orbit orbit-one" aria-hidden="true" animate={{ opacity: [.54, .8, .54], scale: [1, 1.035, 1] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }} />
          <motion.div className="home-orbit orbit-two" aria-hidden="true" animate={{ opacity: [.34, .56, .34], scale: [1.02, 1, 1.02] }} transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }} />
          <div className="home-ai-ornament" aria-hidden="true">
            <span className="home-ai-spark home-ai-spark-one">✦</span>
            <span className="home-ai-dot home-ai-dot-one">·</span>
            <span className="home-ai-dot home-ai-dot-two">·</span>
            <span className="home-ai-symbol">◉</span>
            <span className="home-ai-dot home-ai-dot-three">·</span>
            <span className="home-ai-spark home-ai-spark-two">✦</span>
            <span className="home-ai-label">AI NUTRITION</span>
          </div>
          <motion.button type="button" className="home-plan-heading" aria-label="Open today's meal plan" onClick={() => navigate('Meal plans')} initial={{ opacity: 0 }} animate={{ opacity: 1 }} whileHover={{ boxShadow: '0 13px 32px rgba(16, 125, 85, .15)' }} whileTap={{ opacity: .9 }} transition={{ delay: .45, duration: .35, ease: 'easeOut' }}><span className="home-plan-heading-icon">✳</span><span><small>MADE FOR YOUR DAY</small><strong>Today’s meal plan</strong></span><span className="home-plan-count">6 meals</span></motion.button>
          <div className="home-food-plate" aria-label="Six meal plan selections">
            {planItems.map((item) => (
              <motion.button
                key={item.id}
                type="button"
                className={`day-plan-item plan-${item.id}${selectedPlanItem === item.id ? ' selected' : ''}`}
                aria-label={`Show today's ${item.label.toLowerCase()} plan, ${item.time}`}
                aria-pressed={selectedPlanItem === item.id}
                onClick={() => selectPlanItem(item.id)}
                whileHover={{ y: -3, scale: 1.045 }}
                whileTap={{ scale: .97 }}
                transition={{ type: 'spring', stiffness: 360, damping: 26 }}
              >
                <motion.span aria-hidden="true" animate={{ y: [0, -3, 0] }} transition={{ duration: 3.2 + planItems.indexOf(item) * .22, repeat: Infinity, ease: 'easeInOut', delay: planItems.indexOf(item) * .16 }}>{item.icon}</motion.span>
                <small>{item.label}</small>
                <small className="day-plan-time">{item.time}</small>
              </motion.button>
            ))}
            <span className={`plate-center${selectedItem ? ' has-selection' : ''}`} aria-live="polite" aria-label={selectedItem ? `Selected meal: ${selectedItem.label} at ${selectedItem.time}` : 'NutriAgent balanced meal plan'}>
              <motion.span key={selectedItem?.id ?? 'default'} className="plate-center-mark" initial={{ opacity: 0, scale: .82 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .2 }}>
                {selectedItem?.icon ?? 'N'}
              </motion.span>
              <small>{selectedItem?.label ?? 'YOUR DAY'}</small>
            </span>
          </div>
          {selectedItem && (
            <section className="day-plan-details" aria-live="polite" aria-label={`Today's ${selectedItem.label}`}>
              <div className="day-plan-details-heading">
                <span>{selectedItem.icon}</span>
                <div><small>{selectedItem.time} · TODAY’S PLAN</small><h2>{selectedItem.label}</h2></div>
                <button type="button" onClick={() => { setSelectedPlanItem(null); setPlanMessage(''); }} aria-label="Close meal details">×</button>
              </div>
              <ul>{selectedItem.foods.map((food) => <li key={food}>{food}</li>)}</ul>
              <form className="day-plan-command" onSubmit={runMealCommand}>
                <label htmlFor="replace-plan-food">Change this meal item</label>
                <div>
                  <input id="replace-plan-food" value={replacementFood} onChange={(event) => { setReplacementFood(event.target.value); setPlanMessage(''); }} maxLength={100} placeholder="Type a replacement meal" required />
                  <button className="primary-btn" type="submit" disabled={!replacementFood.trim()}>Run</button>
                </div>
                {planMessage && <p role="status">{planMessage}</p>}
              </form>
            </section>
          )}
        </motion.div>
      </motion.section>
      <section className="home-quick-actions" aria-labelledby="quick-actions-heading">
        <div className="home-section-heading compact"><span className="eyebrow">MADE FOR YOUR EVERYDAY</span><h2 id="quick-actions-heading">Your everyday wellness tools</h2></div>
        <div className="quick-action-grid">
          <motion.button className="quick-action-card" onClick={() => navigate('Food log')} whileHover={{ y: -4, scale: 1.015 }} whileTap={{ scale: .985 }} transition={buttonMotion}><span className="quick-action-icon">🍽</span><strong>Log food</strong><small>Track what you eat today.</small><span className="quick-action-link">Add food →</span></motion.button>
          <motion.button className="quick-action-card" onClick={() => navigate('Meal plans')} whileHover={{ y: -4, scale: 1.015 }} whileTap={{ scale: .985 }} transition={buttonMotion}><span className="quick-action-icon">🥗</span><strong>Plan a meal</strong><small>Find meals that fit your goals.</small><span className="quick-action-link">Plan meal →</span></motion.button>
          <motion.button className="quick-action-card" onClick={() => navigate('Coach')} whileHover={{ y: -4, scale: 1.015 }} whileTap={{ scale: .985 }} transition={buttonMotion}><span className="quick-action-icon">🤖</span><strong>Ask AI coach</strong><small>Get personalized nutrition guidance.</small><span className="quick-action-link">Ask AI →</span></motion.button>
          <motion.button className="quick-action-card" onClick={addWater} whileHover={{ y: -4, scale: 1.015 }} whileTap={{ scale: .985 }} transition={buttonMotion}><span className="quick-action-icon">💧</span><strong>Track water</strong><small>Stay on track with hydration.</small><span className="quick-action-link">Add a glass →</span></motion.button>
        </div>
      </section>
      <section className="home-nutrition" aria-labelledby="home-nutrition-heading">
        <div className="home-section-heading compact"><span className="eyebrow">A LITTLE CHECK-IN</span><h2 id="home-nutrition-heading">Today’s nutrition</h2><p>See how you’re tracking toward your daily goals.</p></div>
        <div className="home-nutrition-grid">{nutritionCards.map((card) => <article className="home-nutrition-card" key={card.label}><span className="nutrition-icon">{card.icon}</span><span className="eyebrow">{card.label}</span><strong>{card.value}<small> / {card.goal}</small></strong><div className="dashboard-stat-track"><i style={{ width: `${card.progress}%` }} /></div><small>{card.progress}% of daily goal</small></article>)}</div>
      </section>
      <section className="home-benefits">
        <div className="home-section-heading"><span className="eyebrow">A LITTLE SUPPORT GOES A LONG WAY</span><h2>Make everyday choices<br />feel a little easier.</h2><p>One calm place for the habits that help you feel your best.</p></div>
        <div className="benefit-grid">
          <motion.button className="benefit-card" onClick={() => navigate('Food log')} whileHover={{ y: -4 }} whileTap={{ scale: .99 }} transition={buttonMotion}><span className="benefit-icon mint">◉</span><span className="eyebrow">01 · NOTICE</span><h3>Understand your meals</h3><p>Keep a simple food journal and see the nutrition behind your everyday choices.</p><span className="benefit-link">Open food journal →</span></motion.button>
          <motion.button className="benefit-card" onClick={() => navigate('Meal plans')} whileHover={{ y: -4 }} whileTap={{ scale: .99 }} transition={buttonMotion}><span className="benefit-icon blue">▦</span><span className="eyebrow">02 · PLAN</span><h3>Find your own rhythm</h3><p>Explore flexible meal ideas built around your preferences, goals, and schedule.</p><span className="benefit-link">Explore meal plans →</span></motion.button>
          <motion.button className="benefit-card" onClick={() => navigate('Progress')} whileHover={{ y: -4 }} whileTap={{ scale: .99 }} transition={buttonMotion}><span className="benefit-icon peach">↗</span><span className="eyebrow">03 · GROW</span><h3>Celebrate your progress</h3><p>Notice the patterns and small wins that add up to lasting, healthy habits.</p><span className="benefit-link">See your progress →</span></motion.button>
        </div>
      </section>
      <section className="home-bottom-cta"><div><span className="eyebrow">START WHERE YOU ARE</span><h2>Your next good choice<br />can start right here.</h2><p>No perfect days needed. Just a little more support, whenever you want it.</p></div><button className="primary-btn" onClick={() => navigate('Login')}>Sign in to get started <span>→</span></button></section>
      <p className="home-disclaimer">NutriAgent provides general wellness and nutrition support, not medical advice or a diagnosis. Talk to your healthcare professional about personal medical concerns.</p>
    </div>
  );
}

function Login({ onBack, onAuthenticated, onDemo }: { onBack: () => void; onAuthenticated: () => void; onDemo: () => void }) {
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);

  async function submitLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get('email') ?? '').trim();
    const password = String(formData.get('password') ?? '');
    setMessage('');
    setIsSubmitting(true);

    let response: Response;
    try {
      response = await fetch(`${import.meta.env.VITE_API_URL ?? 'http://localhost:3000'}/auth/${isRegistering ? 'register' : 'login'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
    } catch {
      setMessage('Could not reach the sign-in server. Make sure the API is running, then try again.');
      setIsSubmitting(false);
      return;
    }

    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      setMessage('The sign-in server returned an unreadable response. Please try again.');
      setIsSubmitting(false);
      return;
    }

    const envelope = isRecord(payload) ? payload : null;
    const error = envelope && isRecord(envelope.error) ? envelope.error : null;
    if (!response.ok || envelope?.success !== true) {
      const apiMessage = error?.message;
      setMessage(typeof apiMessage === 'string' ? apiMessage : 'Invalid email or password.');
      setIsSubmitting(false);
      return;
    }

    const data = isRecord(envelope.data) ? envelope.data : null;
    if (
      !data
      || typeof data.accessToken !== 'string'
      || typeof data.refreshToken !== 'string'
      || !isRecord(data.user)
    ) {
      setMessage('The sign-in server returned incomplete account details. Please try again.');
      setIsSubmitting(false);
      return;
    }

    try {
      const storage = rememberMe ? window.localStorage : window.sessionStorage;
      storage.setItem('nutriagent:auth', JSON.stringify({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        user: data.user,
      }));
      (rememberMe ? window.sessionStorage : window.localStorage).removeItem('nutriagent:auth');
    } catch (storageError) {
      console.error('Unable to save the NutriAgent sign-in session.', storageError);
      setMessage('Sign-in succeeded, but this browser could not save the session. Check your storage settings and try again.');
      setIsSubmitting(false);
      return;
    }

    onAuthenticated();
  }

  return (
    <main className="login-page">
      <section className="login-card" aria-labelledby="login-title">
        <div className="login-story">
          <button className="login-brand" onClick={onBack} aria-label="Return to NutriAgent home">
            <span className="brand-mark">N</span>
            <span>NutriAgent</span>
          </button>
          <div className="login-story-content">
            <span className="login-kicker"><span /> SMALL STEPS. FEEL-GOOD MOMENTUM.</span>
            <h1>A healthier rhythm starts with <em>you.</em></h1>
            <p>Personalized nutrition support that meets you where you are, one everyday choice at a time.</p>
            <div className="login-story-note">
              <span className="login-note-icon">✦</span>
              <span><strong>Your wellness, thoughtfully supported.</strong><small>Plans and insights designed around real life.</small></span>
            </div>
          </div>
          <span className="login-story-footer">Nourish your day. Find your balance.</span>
          <div className="login-orb login-orb-one" />
          <div className="login-orb login-orb-two" />
        </div>
        <div className="login-form-side">
          <button className="login-back" onClick={onBack}>← <span>Back to home</span></button>
          <div className="login-form-wrap">
            <span className="login-form-mark" aria-hidden="true">✳</span>
            <p className="eyebrow">{isRegistering ? 'GET STARTED' : 'WELCOME BACK'}</p>
            <h2 id="login-title">{isRegistering ? 'Create your NutriAgent account' : 'Sign in to NutriAgent'}</h2>
            <p className="login-subtitle">{isRegistering
              ? 'Use your Gmail address and create a new NutriAgent password. Do not use your Google password.'
              : 'Pick up right where your wellness journey left off. Sign in with the password you created for NutriAgent.'}</p>
            <form className="login-form" onSubmit={submitLogin}>
              <label htmlFor="login-email">Email address</label>
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                required
              />
              <div className="login-password-label">
                <label htmlFor="login-password">Password</label>
                {!isRegistering && <button type="button" className="login-inline-link" onClick={() => setMessage('Password recovery will be available when account sign-in is connected.')}>Forgot password?</button>}
              </div>
              <div className="login-password-field">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder={isRegistering ? 'Create a NutriAgent password' : 'Enter your NutriAgent password'}
                  minLength={isRegistering ? 8 : undefined}
                  required
                />
                <button
                  type="button"
                  className="login-show-password"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              <label className="login-remember"><input type="checkbox" name="remember" checked={rememberMe} onChange={(event) => setRememberMe(event.target.checked)} /> <span>Remember me</span></label>
              {message && <p className="login-message" role="status">{message}</p>}
              <button className="login-submit" type="submit" disabled={isSubmitting}>{isSubmitting
                ? (isRegistering ? 'Creating account…' : 'Signing in…')
                : <>{isRegistering ? 'Create account' : 'Sign in'} <span>→</span></>}</button>
            </form>
            <p className="login-account-switch">
              {isRegistering ? 'Already have an account?' : 'New to NutriAgent?'}
              {' '}
              <button type="button" onClick={() => { setIsRegistering((registering) => !registering); setMessage(''); }}>
                {isRegistering ? 'Sign in' : 'Create an account'}
              </button>
            </p>
            <div className="login-divider"><span>OR</span></div>
            <button className="login-demo" type="button" onClick={onDemo}>Continue to demo <span>↗</span></button>
            <p className="login-demo-note">Local preview · No account required</p>
            <p className="login-legal">By continuing, you agree to our <button type="button" onClick={() => setMessage('Terms will be available when account sign-in is connected.')}>Terms</button> and <button type="button" onClick={() => setMessage('Privacy information will be available when account sign-in is connected.')}>Privacy Policy</button>.</p>
          </div>
          <span className="login-safety">Your health journey is personal. Your information should be, too.</span>
        </div>
      </section>
    </main>
  );
}

function PageHeading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: React.ReactNode }) {
  return <div className="page-heading"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="page-description">{description}</p></div>{action}</div>;
}

function Dashboard({ totals, meals, weeklyBars, navigate, waterGlasses, addWater, name, calorieGoal }: { totals: NutritionTotals; meals: Meal[]; weeklyBars: number[]; navigate: (page: PageKey) => void; waterGlasses: number; addWater: () => void; name: string; calorieGoal: number }) {
  const calorieTarget = calorieGoal;
  const calorieProgress = Math.min(Math.round((totals.calories / calorieTarget) * 100), 100);
  const remainingCalories = Math.max(calorieTarget - totals.calories, 0);
  const stats = [
    { label: 'Calories', value: totals.calories.toLocaleString(), unit: 'kcal', target: `of ${calorieTarget.toLocaleString()} kcal`, progress: calorieProgress, symbol: '◒', tone: 'mint' },
    { label: 'Protein', value: `${totals.protein}`, unit: 'g', target: 'of 130 g', progress: Math.min(Math.round((totals.protein / 130) * 100), 100), symbol: '⌁', tone: 'blue' },
    { label: 'Carbohydrates', value: `${totals.carbs}`, unit: 'g', target: 'of 250 g', progress: Math.min(Math.round((totals.carbs / 250) * 100), 100), symbol: '◈', tone: 'peach' },
    { label: 'Hydration', value: `${waterGlasses}`, unit: 'glasses', target: 'of 8 glasses', progress: Math.min(Math.round(waterGlasses / 8 * 100), 100), symbol: '⌇', tone: 'lavender' },
  ];
  const dayLabels = ['Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Mon', 'Tue'];

  return <>
    <div className="dashboard-page">
      <PageHeading
        eyebrow="TUESDAY, OCTOBER 6 · YOUR DAILY CHECK-IN"
        title={`Good morning, ${name}.`}
        description="A clear view of your habits today. Every small choice counts."
        action={<div className="dashboard-heading-actions"><button className="secondary-btn" onClick={() => navigate('Wearables')}>↗ Sync wearable</button><button className="primary-btn" onClick={() => navigate('Food log')}>＋ Log a meal</button></div>}
      />
      <section className="dashboard-hero">
        <div className="dashboard-hero-copy">
          <span className="dashboard-hero-kicker"><i /> YOUR DAILY RHYTHM</span>
          <h2>You’re building a<br />good kind of momentum.</h2>
          <p>You’ve logged {totals.calories.toLocaleString()} calories so far. Keep listening to your hunger and choose what feels nourishing.</p>
          <button className="dashboard-hero-button" onClick={() => navigate('Meal plans')}>View today’s meal plan <span>→</span></button>
          <div className="dashboard-hero-foot"><span>✦</span> Progress is made one meal at a time.</div>
        </div>
        <div className="dashboard-calorie-card">
          <div className="dashboard-calorie-heading"><span>DAILY CALORIES</span><span className="dashboard-calorie-icon">◒</span></div>
          <div className="dashboard-ring">
            <svg className="dashboard-ring-svg" viewBox="0 0 124 124" aria-hidden="true">
              <circle className="dashboard-ring-track" cx="62" cy="62" r="54" />
              <motion.circle
                className="dashboard-ring-value"
                cx="62"
                cy="62"
                r="54"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: calorieProgress / 100 }}
                transition={{ duration: .95, ease: 'easeOut', delay: .18 }}
              />
            </svg>
            <div><strong>{calorieProgress}%</strong><small>of daily goal</small></div>
          </div>
          <div className="dashboard-calorie-total"><strong>{totals.calories.toLocaleString()}</strong><span> / {calorieTarget.toLocaleString()} kcal</span></div>
          <div className="dashboard-calorie-remaining">{remainingCalories.toLocaleString()} kcal remaining</div>
        </div>
        <span className="dashboard-hero-orbit dashboard-hero-orbit-one" />
        <span className="dashboard-hero-orbit dashboard-hero-orbit-two" />
      </section>
      <section className="dashboard-stat-grid" aria-label="Nutrition summary">
        {stats.map((stat, index) => (
          <motion.article
            className={`dashboard-stat ${stat.tone}`}
            key={stat.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -3 }}
            transition={{ duration: .32, delay: index * .055, ease: 'easeOut' }}
          >
            <div className="dashboard-stat-top"><span>{stat.label}</span><i>{stat.symbol}</i></div>
            <div className="dashboard-stat-value">{stat.value}<small>{stat.unit}</small></div>
            <div className="dashboard-stat-target">{stat.target}</div>
            <div className="dashboard-stat-track"><i style={{ width: `${stat.progress}%` }} /></div>
            <div className="dashboard-stat-progress">{stat.progress}% of daily goal</div>
          </motion.article>
        ))}
      </section>
      <section className="dashboard-main-grid">
        <article className="panel dashboard-meals-panel">
          <PanelHeader eyebrow="ON YOUR PLATE" title="Today’s meals" action={<button className="link-btn" onClick={() => navigate('Meal plans')}>Full plan →</button>} />
          <div className="dashboard-meal-list">
            {meals.slice(0, 4).map((meal, index) => (
              <div className="dashboard-meal-row" key={`${meal.name}-${index}`}>
                <span className={`dashboard-meal-mark meal-mark-${index % 3}`}>{meal.category === 'Breakfast' ? '☼' : meal.category === 'Lunch' ? '◉' : meal.category === 'Dinner' ? '✦' : '＋'}</span>
                <div className="dashboard-meal-info"><strong>{meal.name}</strong><span>{meal.category} <i /> {meal.protein}g protein</span></div>
                <strong className="dashboard-meal-calories">{meal.calories}<small> kcal</small></strong>
              </div>
            ))}
          </div>
          <button className="dashboard-add-meal" onClick={() => navigate('Food log')}><span>＋</span> Add something you ate</button>
        </article>
        <article className="panel dashboard-week-panel">
          <PanelHeader eyebrow="YOUR WEEK AT A GLANCE" title="Steady looks good on you." action={<span className="dashboard-week-badge">↗ 12%</span>} />
          <div className="dashboard-week-summary"><strong>84<small>%</small></strong><span>average goal completion</span></div>
          <div className="dashboard-week-chart" aria-label="Weekly nutrition consistency chart">
            {weeklyBars.map((value, index) => (
              <div className={`dashboard-week-column${index === weeklyBars.length - 1 ? ' today' : ''}`} key={`${dayLabels[index]}-${index}`}>
                <span className="dashboard-week-bar" style={{ height: `${value}%` }}><i>{value}%</i></span>
                <small>{dayLabels[index]}</small>
              </div>
            ))}
          </div>
          <p className="dashboard-week-note"><span>✦</span> You’re showing up consistently this week.</p>
        </article>
      </section>
      <section className="dashboard-hydration panel">
        <div><p className="eyebrow">HYDRATION CHECK-IN</p><h3>{waterGlasses} of 8 glasses today</h3><p>Small sips throughout the day can help you stay hydrated.</p></div>
        <div className="dashboard-stat-track"><i style={{ width: `${Math.min(waterGlasses / 8 * 100, 100)}%` }} /></div>
        <button type="button" className="secondary-btn" onClick={addWater}>＋ Add a glass</button>
      </section>
      <section className="dashboard-bottom-grid">
        <article className="panel dashboard-focus-panel">
          <PanelHeader eyebrow="YOUR FOCUS" title="Progress worth noticing" action={<button className="link-btn" onClick={() => navigate('Progress')}>See all →</button>} />
          <ProgressLine label="Protein consistency" value="91%" progress={91} />
          <ProgressLine label="Meal plan adherence" value="84%" progress={84} />
          <ProgressLine label="Weekly activity goal" value="68%" progress={68} />
        </article>
        <article className="dashboard-coach-card">
          <span className="dashboard-coach-symbol">✦</span>
          <p className="eyebrow">A NOTE FROM YOUR AI COACH</p>
          <h3>Keep pairing fiber with protein.</h3>
          <p>Your recent breakfasts are keeping you satisfied longer. Try adding berries or seeds to keep that balance going.</p>
          <button className="dashboard-coach-link" onClick={() => navigate('Coach')}>Chat with your coach <span>→</span></button>
        </article>
      </section>
    </div>
  </>;
}

function FoodLog({ meals, submit, onUpdate, onDelete, calorieGoal }: { meals: Meal[]; submit: (meal: Meal) => void; onUpdate: (meal: Meal) => void; onDelete: (id: string) => void; calorieGoal: number }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All meals');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [photoError, setPhotoError] = useState('');
  const photoInput = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState<MealDraft>(emptyMealDraft);
  useEffect(() => {
    if (!photoPreview) return;
    return () => URL.revokeObjectURL(photoPreview);
  }, [photoPreview]);
  const todaysMeals = meals.filter((meal) => meal.date === localDateValue());
  const todaysTotals = todaysMeals.reduce((sum, meal) => ({
    calories: sum.calories + meal.calories,
    protein: sum.protein + meal.protein,
  }), { calories: 0, protein: 0 });
  const shownMeals = meals.filter((meal) => {
    const query = search.trim().toLowerCase();
    const matchesSearch = meal.name.toLowerCase().includes(query) || meal.category.toLowerCase().includes(query) || (meal.date ?? '').includes(query);
    return matchesSearch && (category === 'All meals' || meal.category === category);
  });

  function saveFood(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const meal: Meal = {
      id: editingId ?? `meal-${Date.now()}`,
      name: draft.name.trim(),
      category: draft.category,
      quantity: draft.quantity.trim(),
      date: draft.date,
      calories: Number(draft.calories),
      protein: Number(draft.protein),
      carbs: Number(draft.carbs),
      fat: Number(draft.fat),
    };
    if (editingId) onUpdate(meal);
    else submit(meal);
    setEditingId(null);
    setDraft(emptyMealDraft());
  }

  function editFood(meal: Meal) {
    setEditingId(meal.id);
    setDraft({ ...meal, date: meal.date ?? localDateValue(), calories: String(meal.calories), protein: String(meal.protein), carbs: String(meal.carbs), fat: String(meal.fat) });
  }

  function cancelEdit() {
    setEditingId(null);
    setDraft(emptyMealDraft());
  }

  function selectPhoto(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setPhotoError('Choose an image file to preview.');
      event.currentTarget.value = '';
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setPhotoError('Choose an image smaller than 8 MB.');
      event.currentTarget.value = '';
      return;
    }
    setPhotoError('');
    setPhotoPreview(URL.createObjectURL(file));
  }

  return <>
    <PageHeading eyebrow="YOUR FOOD JOURNAL" title="Food log" description="A simple, thoughtful record of what you eat." action={<button type="button" className="secondary-btn" onClick={() => photoInput.current?.click()}>{photoPreview ? 'Change photo' : '▧ Add a photo'}</button>} />
    <input ref={photoInput} className="food-photo-input" type="file" accept="image/*" aria-label="Choose a food photo" onChange={selectPhoto} />
    {photoError && <p className="photo-log-note" role="alert">{photoError}</p>}
    {photoPreview && <div className="food-photo-preview"><img src={photoPreview} alt="Selected food preview" /><div><strong>Food photo preview</strong><span>Nutrition details are entered manually and are not analyzed from this photo.</span></div><button type="button" className="link-btn" onClick={() => { setPhotoPreview(''); setPhotoError(''); if (photoInput.current) photoInput.current.value = ''; }}>Remove</button></div>}
    <section className="summary-strip"><div><span>Calories today</span><strong>{todaysTotals.calories.toLocaleString()} <small>/ {calorieGoal.toLocaleString()} kcal</small></strong></div><div><span>Protein today</span><strong>{todaysTotals.protein} <small>/ 130 g</small></strong></div><div><span>Meals logged</span><strong>{todaysMeals.length} <small>today</small></strong></div></section>
    <section className="panel log-composer"><span className="composer-icon">✦</span><div className="composer-body"><h3>{editingId ? 'Update food entry' : 'What did you eat?'}</h3><p>Add the meal and its nutrition details. You can edit or remove it later.</p><FoodEntryForm draft={draft} editing={Boolean(editingId)} onChange={setDraft} onSubmit={saveFood} onCancel={cancelEdit} /></div></section>
    <section className="panel"><PanelHeader eyebrow="FOOD ENTRIES" title="Your food journal" action={<select className="select-control" aria-label="Filter meals" value={category} onChange={(event) => setCategory(event.target.value)}><option>All meals</option>{['Breakfast', 'Morning Snack', 'Lunch', 'Evening Snack', 'Dinner'].map((item) => <option key={item}>{item}</option>)}</select>} />
      <div className="table-toolbar"><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search logged food" aria-label="Search logged food" /></div>
      {shownMeals.length ? <div className="meal-list">{shownMeals.map((meal) => <MealCard key={meal.id} meal={meal} actions={<div className="meal-entry-actions"><button type="button" className="link-btn" onClick={() => editFood(meal)}>Edit</button><button type="button" className="link-btn" onClick={() => onDelete(meal.id)}>Delete</button></div>} />)}</div>
        : <div className="food-empty"><h3>{meals.length ? 'No matching entries.' : 'Your food journal is waiting for you.'}</h3><p>{meals.length ? 'Try another search or meal type.' : 'Start tracking your meals to understand your nutrition better.'}</p></div>}
    </section>
  </>;
}

function MealPlans({ meals, totals, notify, navigate, logMeal, generateGroceries }: { meals: Meal[]; totals: NutritionTotals; notify: (message: string) => void; navigate: (page: PageKey) => void; logMeal: (meal: Meal) => void; generateGroceries: () => void }) {
  const [selectedMeal, setSelectedMeal] = useState<Meal | null>(null);
  const selectedIngredients = selectedMeal?.name.toLowerCase().includes('oat')
    ? 'Rolled oats, milk or yogurt, berries, and a spoonful of nuts or seeds.'
    : selectedMeal?.name.toLowerCase().includes('chicken')
      ? 'Grilled chicken, leafy greens, cooked whole grains, tomato, and a light dressing.'
      : selectedMeal?.name.toLowerCase().includes('salmon')
        ? 'Salmon, leafy greens, a whole grain or starchy vegetable, lemon, and herbs.'
        : selectedMeal
          ? 'Check the recipe details and package labels for exact ingredients and allergen information.'
          : '';
  return <>
    <PageHeading eyebrow="PERSONALIZED FOR YOU" title="Your meal plan" description="A flexible plan that supports your goals, one meal at a time." action={<button className="primary-btn" onClick={() => notify('Plan generation is ready to connect to the AI service.')}>✦ Generate a plan</button>} />
    <div className="week-selector"><button>‹</button><strong>October 5 – 11, 2026</strong><button>›</button><button className="today-chip">This week</button></div>
    <section className="day-row">{['Mon 5','Tue 6','Wed 7','Thu 8','Fri 9','Sat 10','Sun 11'].map((day, index) => <button key={day} className={index === 1 ? 'day-chip selected' : 'day-chip'}><small>{day.split(' ')[0]}</small><strong>{day.split(' ')[1]}</strong></button>)}</section>
    <Card><PanelHeader eyebrow="TUESDAY’S MENU · DEMO PLAN" title="Good food, made doable" action={<span className="pill success">Personalized demo</span>} /><p className="panel-intro">Explore today’s meal ideas and log the ones you eat. Nutrition values are estimates.</p><div className="meal-list">{meals.map((meal, index) => <MealCard key={`${meal.id}-${index}`} meal={meal} actions={<div className="meal-entry-actions"><button type="button" className="link-btn" onClick={() => setSelectedMeal(meal)}>Details</button><button type="button" className="swap-btn" onClick={() => notify(`Showing alternatives for ${meal.name}.`)}>↻ Swap</button></div>} />)}</div><div className="plan-total"><span>Logged today</span><strong>{totals.calories.toLocaleString()} kcal <small>· {totals.protein}g protein · {totals.carbs}g carbs</small></strong></div></Card>
    <div className="inline-actions"><button className="secondary-btn" onClick={() => notify('Plan adaptation is ready to connect to your preferences.')}>↻ Adapt to my week</button><button className="primary-btn" onClick={() => { generateGroceries(); navigate('Grocery'); }}>▤ Build grocery list</button></div>
    {selectedMeal && <div className="recipe-modal-backdrop" onClick={() => setSelectedMeal(null)}><section className="panel recipe-detail-modal" role="dialog" aria-modal="true" aria-labelledby="planned-meal-title" onClick={(event) => event.stopPropagation()}>
      <button type="button" className="recipe-modal-close" onClick={() => setSelectedMeal(null)} aria-label="Close meal details">×</button>
      <p className="eyebrow">{selectedMeal.category} · {selectedMeal.quantity}</p>
      <h2 id="planned-meal-title">{selectedMeal.name}</h2>
      <div className="recipe-detail-stats"><span>{selectedMeal.calories} kcal</span><span>{selectedMeal.protein}g protein</span><span>{selectedMeal.carbs}g carbs</span><span>{selectedMeal.fat}g fat</span></div>
      <h3>Ingredients</h3><p>{selectedIngredients}</p>
      <h3>Preparation</h3><p>Prepare the ingredients, cook thoroughly as needed, and serve together. Nutrition values are estimates for the demo.</p>
      <h3>Why it may work for you</h3><p>This meal contributes protein and energy to your day. Choose foods and portions that feel right for your needs.</p>
      <div className="recipe-card-actions"><button type="button" className="secondary-btn" onClick={() => { setSelectedMeal(null); navigate('Recipes'); }}>View recipes</button><button type="button" className="primary-btn" onClick={() => { logMeal(selectedMeal); setSelectedMeal(null); }}>Log this meal</button></div>
    </section></div>}
  </>;
}

function Progress({ weeklyBars, totals, waterGlasses, calorieGoal }: { weeklyBars: number[]; totals: NutritionTotals; waterGlasses: number; calorieGoal: number }) {
  const calorieProgress = Math.min(Math.round(totals.calories / calorieGoal * 100), 100);
  const proteinProgress = Math.min(Math.round(totals.protein / 120 * 100), 100);
  const waterWeek = [6, 5, 7, 4, 8, 6, waterGlasses];
  return <>
    <PageHeading eyebrow="YOUR JOURNEY" title="Progress, not perfection." description="Notice your patterns and celebrate the habits you’re building." action={<select className="select-control" aria-label="Progress date range"><option>Last 7 days</option><option>Last 14 days</option><option>Last 30 days</option></select>} />
    <section className="stats-grid"><ProgressCard label="Calories today" value={totals.calories.toLocaleString()} unit="kcal" caption={`${calorieProgress}% of your daily goal`} tone="emerald" symbol="◒" progress={calorieProgress} /><ProgressCard label="Protein today" value={`${totals.protein}`} unit="g" caption={`${proteinProgress}% of your 120 g goal`} tone="cyan" symbol="⌁" progress={proteinProgress} /><ProgressCard label="Logging streak" value="12" unit="days" caption="your longest is 18 days" tone="amber" symbol="✦" progress={67} /><ProgressCard label="Hydration today" value={`${waterGlasses}`} unit="glasses" caption={`${Math.min(Math.round(waterGlasses / 8 * 100), 100)}% of your 8 glass goal`} tone="violet" symbol="⌇" progress={Math.min(Math.round(waterGlasses / 8 * 100), 100)} /></section>
    <section className="panel-grid"><article className="panel chart-panel"><PanelHeader eyebrow="CONSISTENCY" title="Daily plan adherence" action={<span className="pill success">Weekly avg 84%</span>} /><div className="progress-chart">{weeklyBars.map((value, i) => <div className="progress-column" key={i}><strong>{value}%</strong><span className="progress-column-track"><i style={{ height: `${value}%` }} /></span><small>{['Wed','Thu','Fri','Sat','Sun','Mon','Tue'][i]}</small></div>)}</div></article><article className="panel"><PanelHeader eyebrow="BODY METRICS" title="Weight trend" action={<span className="pill success">↓ trending gently</span>} /><div className="weight-display"><strong>68.4 <small>kg</small></strong><span>−1.2 kg since Sep 8</span></div><div className="sparkline"><span /><span /><span /><span /><span /><span /><span /></div><p className="panel-intro">Measurements are optional. Progress is more than a number.</p></article></section>
    <section className="panel chart-panel"><PanelHeader eyebrow="HYDRATION HABITS" title="Water intake this week" action={<span className="pill success">{waterGlasses} glasses today</span>} /><div className="progress-chart">{waterWeek.map((value, i) => <div className="progress-column" key={i}><strong>{value}</strong><span className="progress-column-track"><i style={{ height: `${Math.min(value / 8 * 100, 100)}%` }} /></span><small>{['Wed','Thu','Fri','Sat','Sun','Mon','Tue'][i]}</small></div>)}</div><p className="panel-intro">Daily counts are saved on this device. Hydration needs differ from person to person.</p></section>
    <section className="panel"><PanelHeader eyebrow="NUTRIENT CHECK-IN" title="A few nutrients to keep an eye on" /><div className="nutrient-grid"><Nutrient label="Fiber" value="72%" note="Add beans, fruit, or whole grains" /><Nutrient label="Vitamin D" value="58%" note="Discuss supplements with your clinician" /><Nutrient label="Iron" value="88%" note="Looking good this week" /></div><p className="disclaimer">These are food-log estimates, not a diagnosis. Ask a qualified clinician about health concerns.</p></section>
  </>;
}

function Grocery({ groceries, toggle, remove, clearPurchased, generate, newGrocery, setNewGrocery, submit }: { groceries: GroceryItem[]; toggle: (index: number) => void; remove: (index: number) => void; clearPurchased: () => void; generate: () => void; newGrocery: string; setNewGrocery: (value: string) => void; submit: (event: FormEvent<HTMLFormElement>) => void }) {
  const [search, setSearch] = useState('');
  const done = groceries.filter((item) => item.checked).length;
  const remaining = groceries.length - done;
  const visibleGroceries = groceries.map((item, index) => ({ item, index })).filter(({ item }) => item.name.toLowerCase().includes(search.trim().toLowerCase()));
  return <>
    <PageHeading eyebrow="FROM YOUR MEAL PLAN" title="This week’s grocery list" description="Everything you need for the week, grouped to make shopping easier." action={<div className="grocery-heading-actions"><button type="button" className="secondary-btn" onClick={generate}>Generate from meal plan</button><button type="button" className="secondary-btn" onClick={() => window.print()}>Print list</button></div>} />
    <section className="summary-strip"><div><span>Total items</span><strong>{groceries.length} <small>on your list</small></strong></div><div><span>Purchased</span><strong>{done} <small>items</small></strong></div><div><span>Remaining</span><strong>{remaining} <small>to shop</small></strong></div></section>
    <section className="panel"><PanelHeader eyebrow="YOUR SHOPPING LIST" title="Shopping list" action={<button type="button" className="link-btn" onClick={clearPurchased} disabled={!done}>Clear purchased</button>} />
      <div className="table-toolbar"><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search grocery items" aria-label="Search grocery items" /></div>
      <div className="grocery-list">{visibleGroceries.map(({ item, index }) => <div key={`${item.name}-${index}`} className={item.checked ? 'grocery-item checked' : 'grocery-item'}><button type="button" className="grocery-check" onClick={() => toggle(index)} aria-label={`${item.checked ? 'Mark not purchased' : 'Mark purchased'}: ${item.name}`}><span className="check-box">{item.checked ? '✓' : ''}</span></button><span className="grocery-name">{item.name}<small>{item.category}</small></span><span className="grocery-amount">{item.amount}</span><button type="button" className="grocery-remove" aria-label={`Remove ${item.name}`} onClick={() => remove(index)}>×</button></div>)}</div>
      {!visibleGroceries.length && <div className="food-empty"><h3>{groceries.length ? 'No matching grocery items.' : 'Your grocery list is ready to be created.'}</h3><p>{groceries.length ? 'Try a different search.' : 'Generate items from your meal plan to get started.'}</p>{!groceries.length && <button type="button" className="secondary-btn" onClick={generate}>Generate grocery list</button>}</div>}
      <form className="inline-form add-grocery-form" onSubmit={submit}><input required maxLength={100} value={newGrocery} onChange={(event) => setNewGrocery(event.target.value)} placeholder="Add an item to your list" aria-label="New grocery item" /><button className="secondary-btn" type="submit">＋ Add item</button></form>
    </section>
  </>;
}

function Coach({ messages, chatInput, setChatInput, submit, typing }: { messages: Message[]; chatInput: string; setChatInput: (value: string) => void; submit: (event: FormEvent<HTMLFormElement>) => void; typing: boolean }) {
  return <>
    <PageHeading eyebrow="DEMO RESPONSES · NO LIVE AI CONNECTED" title="Your AI Nutrition Coach" description="Ask a nutrition question and explore supportive, predefined demo guidance." />
    <section className="chat-layout"><aside className="panel chat-sidebar"><PanelHeader eyebrow="YOUR TEAM" title="Conversations" /><button className="conversation active"><span className="avatar ai-avatar">✦</span><span><strong>NutriAgent coach</strong><small>Nutrition guidance · Demo</small></span></button><div className="coach-note"><p className="eyebrow">QUICK QUESTIONS</p><button type="button" className="link-btn" onClick={() => setChatInput('What should I eat for dinner?')}>Dinner ideas</button><button type="button" className="link-btn" onClick={() => setChatInput('How can I increase protein?')}>Increase protein</button><button type="button" className="link-btn" onClick={() => setChatInput('How much water should I drink?')}>Hydration tips</button></div></aside><article className="panel chat-panel"><header className="chat-header"><span className="avatar ai-avatar">✦</span><span><strong>NutriAgent coach</strong><small>Predefined demo guidance · Not medical advice</small></span></header><div className="message-list" aria-live="polite">{messages.map((message, index) => <div key={`${message.timestamp ?? 'welcome'}-${index}`} className={`message ${message.from === 'you' ? 'message-you' : ''}`}><span>{message.text}</span><small>{message.from === 'you' ? 'You' : 'NutriAgent demo'} · {message.timestamp ? new Date(message.timestamp).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : 'just now'}</small></div>)}{typing && <div className="message"><span className="typing-indicator" aria-label="Coach is typing"><i /><i /><i /></span><small>NutriAgent demo is preparing a reply…</small></div>}<div className="safety-note">Demo replies are predefined and are not generated by a live AI model. For urgent or personal medical concerns, contact your healthcare professional.</div></div><form className="chat-composer" onSubmit={submit}><input value={chatInput} onChange={(event) => setChatInput(event.target.value)} placeholder="Ask a nutrition question…" aria-label="Ask the demo nutrition coach" /><button className="primary-btn" type="submit" disabled={!chatInput.trim() || typing}>Send ↗</button></form></article></section>
  </>;
}

function Recipes({ saved, toggleSave, addToPlan }: { saved: string[]; toggleSave: (name: string) => void; addToPlan: (recipe: Recipe) => void }) {
  const [filter, setFilter] = useState('All recipes');
  const [search, setSearch] = useState('');
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const filters = ['All recipes', 'High protein', 'Low carb', 'Quick Meals', 'Breakfast', 'Lunch', 'Dinner', 'Healthy Snacks', 'Vegetarian', 'Vegan', 'Saved'];
  const query = search.trim().toLowerCase();
  const filtered = recipes.filter((recipe) => {
    const matchesFilter = filter === 'All recipes'
      || (filter === 'Saved' ? saved.includes(recipe.name) : recipe.tags.some((tag) => tag.toLowerCase() === filter.toLowerCase()) || (filter === 'Low carb' && recipe.carbs <= 40));
    const searchableText = [recipe.name, recipe.description, ...recipe.tags].join(' ').toLowerCase();
    return matchesFilter && (!query || searchableText.includes(query));
  });
  return <>
    <PageHeading eyebrow="THE COMMUNITY TABLE" title="Recipes to feel good about." description="Practical inspiration with nutrition details you can trust." />
    <section className="panel recipe-toolbar">
      <input
        aria-label="Search recipes"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="⌕  Search meals, ingredients, or cuisines"
      />
      <div className="filter-chips" aria-label="Filter recipes">
        {filters.map((chip) => (
          <button
            key={chip}
            type="button"
            className={filter === chip ? 'filter-chip active' : 'filter-chip'}
            onClick={() => setFilter(chip)}
            aria-pressed={filter === chip}
          >
            {chip}
          </button>
        ))}
      </div>
    </section>
    <p className="recipe-result-count" aria-live="polite">
      {filtered.length} {filtered.length === 1 ? 'recipe' : 'recipes'} found
    </p>
    {filtered.length > 0
      ? <section className="recipe-grid">
        {filtered.map((recipe) => (
          <motion.article
            className="panel recipe-card"
            key={recipe.name}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: .16 }}
            whileHover={{ y: -5 }}
            transition={{ duration: .35, ease: 'easeOut' }}
          >
            <div className={`recipe-art recipe-art-${recipes.indexOf(recipe) + 1}`}>
              <img src={recipe.image} alt={recipe.name} loading="lazy" onError={(event) => { event.currentTarget.style.display = 'none'; }} />
              <span>{recipe.artLabel}</span>
              <button
                type="button"
                className={saved.includes(recipe.name) ? 'save-recipe saved' : 'save-recipe'}
                aria-label={`${saved.includes(recipe.name) ? 'Remove saved' : 'Save'} ${recipe.name}`}
                aria-pressed={saved.includes(recipe.name)}
                onClick={() => toggleSave(recipe.name)}
              >
                {saved.includes(recipe.name) ? '♥' : '♡'}
              </button>
            </div>
            <div className="recipe-copy">
              <div className="recipe-tags">{recipe.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
              <h3>{recipe.name}</h3>
              <p>{recipe.description}</p>
              <div className="recipe-nutrition"><strong>{recipe.calories} <small>kcal</small></strong><span>{recipe.protein}g protein</span><span>{recipe.minutes} min · {recipe.difficulty}</span></div>
              <div className="recipe-card-actions"><button type="button" className="secondary-btn" onClick={() => setSelectedRecipe(recipe)}>View recipe</button><button type="button" className="primary-btn" onClick={() => addToPlan(recipe)}>Add to meal plan</button></div>
            </div>
          </motion.article>
        ))}
      </section>
      : <section className="panel recipe-empty">
        <span aria-hidden="true">⌕</span>
        <h2>No recipes found</h2>
        <p>{filter === 'Saved' && saved.length === 0 ? 'Save a recipe with the heart button and it will appear here.' : 'Try another search or choose a different filter.'}</p>
        <button className="secondary-btn" type="button" onClick={() => { setSearch(''); setFilter('All recipes'); }}>Clear search and filters</button>
      </section>}
    {selectedRecipe && <div className="recipe-modal-backdrop" onClick={() => setSelectedRecipe(null)}><section className="panel recipe-detail-modal" role="dialog" aria-modal="true" aria-labelledby="recipe-detail-title" onClick={(event) => event.stopPropagation()}>
      <button type="button" className="recipe-modal-close" onClick={() => setSelectedRecipe(null)} aria-label="Close recipe details">×</button>
      <div className={`recipe-art recipe-art-${recipes.indexOf(selectedRecipe) + 1}`}><img src={selectedRecipe.image} alt="" onError={(event) => { event.currentTarget.style.display = 'none'; }} /></div>
      <p className="eyebrow">{selectedRecipe.minutes} MINUTES · {selectedRecipe.difficulty}</p>
      <h2 id="recipe-detail-title">{selectedRecipe.name}</h2>
      <p>{selectedRecipe.description}</p>
      <div className="recipe-detail-stats"><span>{selectedRecipe.calories} kcal</span><span>{selectedRecipe.protein}g protein</span><span>{selectedRecipe.carbs}g carbs</span><span>{selectedRecipe.fat}g fat</span></div>
      <h3>Ingredients</h3><p>{selectedRecipe.ingredients.join(' · ')}</p>
      <h3>Preparation</h3><p>Prepare the ingredients, cook the grains and protein as needed, then combine with the vegetables and season to taste.</p>
      <h3>Why it’s a nourishing choice</h3><p>Offers a mix of protein, carbohydrates, and vegetables. Adjust ingredients to your preferences and allergy needs.</p>
      <button type="button" className="primary-btn" onClick={() => { addToPlan(selectedRecipe); setSelectedRecipe(null); }}>Add to meal plan</button>
    </section></div>}
  </>;
}

function Reminders({ reminders, toggle, add, update, remove }: { reminders: Reminder[]; toggle: (index: number) => void; add: (reminder: Reminder) => void; update: (index: number, reminder: Reminder) => void; remove: (index: number) => void }) {
  const [name, setName] = useState('');
  const [time, setTime] = useState('');
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  function saveReminder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const reminder = { name: name.trim(), time: time.trim(), enabled: editingIndex === null ? true : reminders[editingIndex].enabled };
    if (editingIndex === null) add(reminder);
    else update(editingIndex, reminder);
    setEditingIndex(null);
    setName('');
    setTime('');
  }

  function startEdit(index: number) {
    setEditingIndex(index);
    setName(reminders[index].name);
    setTime(reminders[index].time);
  }

  return <>
    <PageHeading eyebrow="GENTLE ROUTINES" title="Reminders that work for you." description="A nudge, never a judgment. Set a rhythm that fits your life." />
    <section className="panel"><PanelHeader eyebrow="YOUR SCHEDULE" title="Upcoming reminders" action={<span className="pill success">Timezone · Local</span>} />{reminders.length ? <div className="reminder-list">{reminders.map((item, index) => <div className="reminder-setting" key={`${item.name}-${index}`}><span className="reminder-symbol">{index === 1 ? '◉' : index === 2 ? '⌁' : '◷'}</span><div className="reminder-description"><strong>{item.name}</strong><small>{item.time} · Every day</small></div><button type="button" className={item.enabled ? 'toggle enabled' : 'toggle'} onClick={() => toggle(index)} aria-label={`${item.enabled ? 'Disable' : 'Enable'} ${item.name}`} aria-pressed={item.enabled}><i /></button><button type="button" className="link-btn" onClick={() => startEdit(index)}>Edit</button><button type="button" className="link-btn" onClick={() => remove(index)}>Delete</button></div>)}</div> : <div className="food-empty"><h3>No reminders yet</h3><p>Add a gentle reminder for a meal or water break.</p></div>}
      <form className="inline-form reminder-form" onSubmit={saveReminder}><input required maxLength={80} value={name} onChange={(event) => setName(event.target.value)} placeholder="Reminder name (e.g. Drink water)" aria-label="Reminder name" /><input required value={time} onChange={(event) => setTime(event.target.value)} placeholder="Time (e.g. 08:00 AM)" aria-label="Reminder time" /><button type="submit" className="primary-btn">{editingIndex === null ? '＋ Add reminder' : 'Save reminder'}</button>{editingIndex !== null && <button type="button" className="secondary-btn" onClick={() => { setEditingIndex(null); setName(''); setTime(''); }}>Cancel</button>}</form>
    </section>
    <section className="panel"><PanelHeader eyebrow="A LITTLE CONTEXT" title="Your reminder preferences" /><div className="form-grid"><label>Timezone<select defaultValue="Asia/Kolkata"><option value="Asia/Kolkata">India Standard Time (GMT+5:30)</option><option>Eastern Time</option><option>Pacific Time</option></select></label><label>Quiet hours<input type="text" defaultValue="10:00 PM – 8:00 AM" /></label></div></section>
  </>;
}

function Wearables({ notify }: { notify: (message: string) => void }) {
  const [connected, setConnected] = useState<string[]>(['Apple Health']);
  const devices = ['Apple Health', 'Fitbit', 'Google Fit'];
  return <>
    <PageHeading eyebrow="A MORE COMPLETE PICTURE" title="Your connected devices." description="Choose what to share. Your health data stays yours." />
    <section className="panel"><PanelHeader eyebrow="CONNECTED APPS" title="Devices & data" action={<span className="pill success">Encrypted connection</span>} />{devices.map((device, index) => <div className="device-row" key={device}><span className={`device-mark device-${index}`}>{['◉','F','G'][index]}</span><span className="device-info"><strong>{device}</strong><small>{connected.includes(device) ? 'Synced 18 minutes ago' : 'Not connected'}</small></span>{connected.includes(device) ? <><span className="pill success">Connected</span><button className="secondary-btn" onClick={() => { notify(`${device} sync started.`); }}>Sync now</button><button className="link-btn" onClick={() => setConnected((items) => items.filter((item) => item !== device))}>Disconnect</button></> : <button className="secondary-btn" onClick={() => { setConnected((items) => [...items, device]); notify(`${device} connected in demo mode.`); }}>Connect</button>}</div>)}</section>
    <section className="stats-grid"><ProgressCard label="Steps today" value="7,842" unit="steps" caption="Good progress toward 10k" tone="emerald" symbol="↗" progress={78} /><ProgressCard label="Active energy" value="386" unit="kcal" caption="From connected device" tone="cyan" symbol="◒" progress={65} /><ProgressCard label="Sleep" value="7.4" unit="hrs" caption="Last night" tone="violet" symbol="☾" progress={82} /><ProgressCard label="Resting heart rate" value="64" unit="bpm" caption="Daily average" tone="amber" symbol="♡" progress={70} /></section>
    <p className="disclaimer">Wearable readings are estimates. You control the connections and may disconnect at any time.</p>
  </>;
}

function Profile({ submit, saved, profile }: { submit: (event: FormEvent<HTMLFormElement>) => void; saved: boolean; profile: ProfileData }) {
  return <>
    <PageHeading eyebrow="YOUR PERSONAL SETTINGS" title="A plan that fits you." description="Your preferences help us make your nutrition experience personal and practical." />
    <form className="panel profile-form" onSubmit={submit}>
      <PanelHeader eyebrow="ABOUT YOU" title="Profile & health basics" />
      <div className="form-grid">
        <label>Name<input name="name" required maxLength={80} defaultValue={profile.name} /></label>
        <label>Age<input name="age" type="number" min="13" max="120" required defaultValue={profile.age} /></label>
        <label>Height<input name="height" type="number" min="80" max="250" required defaultValue={profile.height} /><small>centimeters</small></label>
        <label>Current weight<input name="weight" type="number" min="20" max="500" step="0.1" required defaultValue={profile.weight} /><small>kilograms</small></label>
        <label>Activity level<select name="activity" defaultValue={profile.activity}><option value="LIGHT">Light activity</option><option value="MODERATE">Moderate activity</option><option value="ACTIVE">Very active</option></select></label>
        <label>Fitness goal<select name="goal" defaultValue={profile.goal}><option value="LOSE">Weight loss</option><option value="GAIN">Weight gain</option><option value="MUSCLE">Muscle gain</option><option value="LIFESTYLE">Healthy lifestyle</option><option value="MAINTAIN">Maintenance</option></select></label>
        <label>Daily calorie goal<input name="calorieGoal" type="number" min="800" max="10000" step="50" required defaultValue={profile.calorieGoal} /><small>kcal · set with your health professional if needed</small></label>
      </div>
      <div className="form-divider" />
      <PanelHeader eyebrow="HOW YOU LIKE TO EAT" title="Food preferences" />
      <div className="form-grid">
        <label>Diet preference<select name="diet" defaultValue={profile.diet}><option>Vegetarian</option><option>Non-Vegetarian</option><option>Vegan</option><option>Other</option><option>Balanced</option></select></label>
        <label>Allergies<input name="allergies" type="text" defaultValue={profile.allergies} /></label>
        <label className="full-field">Foods you prefer to avoid<input name="avoid" type="text" defaultValue={profile.avoid} placeholder="Add foods separated by commas" /></label>
      </div>
      <div className="profile-footer"><span>{saved ? '✓ Your nutrition preferences have been updated.' : 'You can update these details anytime.'}</span><button type="submit" className="primary-btn">Save profile</button></div>
      <p className="disclaimer">NutriAgent offers general nutrition support, not diagnosis or medical treatment.</p>
    </form>
  </>;
}

function Reviews({ notify }: { notify: (message: string) => void }) {
  const [selected, setSelected] = useState('Maya Chen');
  return <>
    <PageHeading eyebrow="NUTRITIONIST WORKSPACE" title="Plan review queue" description="Review AI-assisted meal plans for your assigned clients." action={<span className="pill warning">3 awaiting review</span>} />
    <section className="review-layout"><aside className="panel review-queue"><PanelHeader eyebrow="PENDING" title="Clients" />{['Maya Chen','Aisha Patel','Daniel Wu'].map((client, index) => <button className={selected === client ? 'review-client selected' : 'review-client'} onClick={() => setSelected(client)} key={client}><span className="avatar">{client.split(' ').map((part) => part[0]).join('')}</span><span><strong>{client}</strong><small>{index === 0 ? 'Plan · submitted 22m ago' : 'Plan · submitted yesterday'}</small></span><i className="queue-dot" /></button>)}</aside><article className="panel review-detail"><PanelHeader eyebrow="AI PLAN · VERSION 2" title={`${selected}’s weekly meal plan`} action={<span className="pill warning">Needs your review</span>} /><p className="panel-intro">Personalized for the client’s stated goals and food preferences. Check the plan and make adjustments as needed.</p><div className="review-metrics"><div><span>Daily energy</span><strong>1,920 kcal</strong></div><div><span>Protein</span><strong>118 g</strong></div><div><span>Restrictions</span><strong>Peanut allergy</strong></div></div><div className="review-meal"><strong>Breakfast · Berry overnight oats</strong><span>430 kcal · 28g protein</span></div><div className="review-meal"><strong>Lunch · Lentil & quinoa bowl</strong><span>610 kcal · 34g protein</span></div><div className="review-meal"><strong>Dinner · Lemon herb salmon</strong><span>680 kcal · 42g protein</span></div><label className="review-comment">Review notes<textarea placeholder="Add context or suggested changes…" rows={3} /></label><div className="inline-actions"><button className="secondary-btn" onClick={() => notify('Plan returned for adjustments.')}>Request changes</button><button className="primary-btn" onClick={() => notify('Plan approved and client notified.')}>Approve plan ✓</button></div><p className="disclaimer">Confirm safety and appropriateness with the client before approving. This tool does not replace clinical judgment.</p></article></section>
  </>;
}

function Admin({ notify }: { notify: (message: string) => void }) {
  const [filter, setFilter] = useState('All users');
  return <>
    <PageHeading eyebrow="ADMINISTRATION" title="Platform overview" description="Manage access and review community content." />
    <section className="stats-grid"><ProgressCard label="Active members" value="1,248" unit="" caption="+8% this month" tone="emerald" symbol="♙" progress={78} /><ProgressCard label="Nutritionists" value="28" unit="" caption="3 awaiting verification" tone="cyan" symbol="✚" progress={65} /><ProgressCard label="Pending reviews" value="16" unit="" caption="Recipes and reports" tone="amber" symbol="◷" progress={48} /><ProgressCard label="Service health" value="99.9" unit="%" caption="All systems operational" tone="violet" symbol="✓" progress={100} /></section>
    <section className="panel"><PanelHeader eyebrow="ACCOUNT MANAGEMENT" title="Recent users" action={<button className="secondary-btn" onClick={() => notify('User export prepared.')}>Export list</button>} /><div className="table-toolbar"><input placeholder="Search users…" aria-label="Search users" /><select className="select-control" value={filter} onChange={(event) => setFilter(event.target.value)}><option>All users</option><option>Members</option><option>Nutritionists</option><option>Admins</option></select></div><div className="admin-table"><div className="table-row table-head"><span>MEMBER</span><span>ROLE</span><span>STATUS</span><span>JOINED</span><span>ACTION</span></div>{[['Maya Chen','Member','Active','Oct 1'],['Jordan Lee','Nutritionist','Verified','Sep 28'],['Aisha Patel','Member','Active','Sep 22'],['Sam Rivera','Nutritionist','Pending verification','Sep 20']].filter((row) => filter === 'All users' || (filter === 'Members' ? row[1] === 'Member' : filter === 'Nutritionists' ? row[1] === 'Nutritionist' : false)).map((row) => <div className="table-row" key={row[0]}><strong>{row[0]}</strong><span>{row[1]}</span><span><i className="status-dot" />{row[2]}</span><span>{row[3]}</span><button className="link-btn" onClick={() => notify(`Admin action opened for ${row[0]}.`)}>Manage</button></div>)}</div></section>
    <section className="panel moderation-card"><span className="insight-icon">✦</span><div><p className="eyebrow">CONTENT MODERATION</p><h3>8 items need attention</h3><p>Review submitted recipes and community reports.</p></div><button className="secondary-btn" onClick={() => notify('Moderation queue opened.')}>Open queue →</button></section>
  </>;
}

function PanelHeader({ eyebrow, title, action }: { eyebrow: string; title: string; action?: React.ReactNode }) {
  return <div className="panel-header"><div><p className="eyebrow">{eyebrow}</p><h3>{title}</h3></div>{action}</div>;
}

function ProgressLine({ label, value, progress }: { label: string; value: string; progress: number }) {
  return <div className="goal-item"><div className="goal-head"><span>{label}</span><strong>{value}</strong></div><div className="progress-track"><span style={{ width: `${progress}%` }} /></div></div>;
}

function Nutrient({ label, value, note }: { label: string; value: string; note: string }) {
  return <div className="nutrient-item"><div><strong>{label}</strong><span>{value}</span></div><div className="progress-track"><span style={{ width: value }} /></div><small>{note}</small></div>;
}

type GroceryItem = { name: string; amount: string; category: string; checked: boolean };
type Reminder = { name: string; time: string; enabled: boolean };
type Message = { from: string; text: string; timestamp?: string };
type ProfileData = { name: string; age: string; height: string; weight: string; activity: string; goal: string; diet: string; allergies: string; avoid: string; calorieGoal: string };
type Recipe = (typeof recipes)[number];
