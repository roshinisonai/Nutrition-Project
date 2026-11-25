import { FormEvent } from 'react';
import { MealDraft } from '../types';

type FoodEntryFormProps = {
  draft: MealDraft;
  editing: boolean;
  onChange: (draft: MealDraft) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
};

const mealTypes = ['Breakfast', 'Morning Snack', 'Lunch', 'Evening Snack', 'Dinner'];

export function FoodEntryForm({ draft, editing, onChange, onSubmit, onCancel }: FoodEntryFormProps) {
  return (
    <form className="food-entry-form" onSubmit={onSubmit}>
      <label>Food name<input required maxLength={100} value={draft.name} onChange={(event) => onChange({ ...draft, name: event.target.value })} placeholder="e.g. Greek yogurt with berries" /></label>
      <label>Meal type<select value={draft.category} onChange={(event) => onChange({ ...draft, category: event.target.value })}>{mealTypes.map((item) => <option key={item}>{item}</option>)}</select></label>
      <label>Date<input required type="date" value={draft.date ?? ''} onChange={(event) => onChange({ ...draft, date: event.target.value })} /></label>
      <label>Quantity<input required maxLength={40} value={draft.quantity} onChange={(event) => onChange({ ...draft, quantity: event.target.value })} /></label>
      <label>Calories<input required type="number" min="0" max="10000" value={draft.calories} onChange={(event) => onChange({ ...draft, calories: event.target.value })} /></label>
      <label>Protein (g)<input required type="number" min="0" max="1000" value={draft.protein} onChange={(event) => onChange({ ...draft, protein: event.target.value })} /></label>
      <label>Carbs (g)<input required type="number" min="0" max="1000" value={draft.carbs} onChange={(event) => onChange({ ...draft, carbs: event.target.value })} /></label>
      <label>Fats (g)<input required type="number" min="0" max="1000" value={draft.fat} onChange={(event) => onChange({ ...draft, fat: event.target.value })} /></label>
      <div className="food-entry-actions">
        <button className="primary-btn" type="submit">{editing ? 'Save changes' : 'Add food'}</button>
        {editing && <button className="secondary-btn" type="button" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
