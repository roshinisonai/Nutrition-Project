import { Meal } from '../types';
import { motion } from 'framer-motion';

type MealCardProps = {
  meal: Meal;
  actions?: React.ReactNode;
};

export function MealCard({ meal, actions }: MealCardProps) {
  const icon = meal.category === 'Breakfast'
    ? '☼'
    : meal.category === 'Lunch'
      ? '◉'
      : meal.category === 'Dinner'
        ? '✦'
        : '＋';

  return (
    <motion.div
      className="meal-row"
      whileHover={{ x: 3 }}
      transition={{ type: 'spring', stiffness: 340, damping: 28 }}
    >
      <div className="meal-thumb" aria-hidden="true">{icon}</div>
      <motion.div className="meal-labels">
        <h4>{meal.name}</h4>
        <span>{meal.category} · {meal.quantity} · {meal.protein}g protein{meal.date && ` · ${new Date(`${meal.date}T00:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`}</span>
      </motion.div>
      <div className="meal-meta">
        <strong>{meal.calories} kcal</strong>
        <small>{meal.carbs}C · {meal.fat}F</small>
      </div>
      {actions}
    </motion.div>
  );
}
