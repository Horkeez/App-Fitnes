// Эти типы отражают структуру schema.sql (таблицы Supabase).
// Когда подключим реальные запросы, Supabase JS клиент можно типизировать
// этими же интерфейсами через generic <Database>.

export type ExerciseKind = 'strength' | 'cardio' | 'swimming';

export interface Profile {
  id: string;
  sex: 'male' | 'female' | 'other' | null;
  height_cm: number | null;
  birth_date: string | null;
  goal: string | null;
  target_kcal: number | null;
  target_protein: number | null;
  target_fat: number | null;
  target_carbs: number | null;
}

export interface MuscleGroup {
  id: string;
  name: string;
  sort_order: number;
}

export interface Exercise {
  id: string;
  muscle_group_id: string;
  owner_id: string | null;
  name: string;
  kind: ExerciseKind;
  technique_text: string | null;
  loop_url: string | null;
  thumbnail_url: string | null;
}

// ПЛАН — шаблон тренировки, составляется в конструкторе
export interface WorkoutTemplate {
  id: string;
  user_id: string;
  name: string;
}

export interface TemplateExercise {
  id: string;
  template_id: string;
  exercise_id: string;
  sort_order: number;
}

export interface TemplateSet {
  id: string;
  template_exercise_id: string;
  set_number: number;
  target_weight_kg: number | null;
  target_reps: number | null;
  target_duration_sec: number | null;
  target_distance_m: number | null;
  // Настройка таймера отдыха для упражнения (используется в конструкторе)
  rest_enabled: boolean;
  rest_duration_sec: number;
}

// Событие в календаре: тренировка (со ссылкой на шаблон) или заметка
// (СПА, бассейн и т.д.) — оба различаются только цветом и наличием template_id.
export interface CalendarEvent {
  id: string;
  user_id: string;
  date: string; // 'YYYY-MM-DD'
  title: string;
  color: string;
  template_id: string | null;
  done: boolean;
}

// ФАКТ — конкретные подходы за день, независимы от шаблона
export interface LoggedSet {
  id: string;
  calendar_event_id: string;
  exercise_id: string;
  set_number: number;
  target_weight_kg: number | null;
  target_reps: number | null;
  actual_weight_kg: number | null;
  actual_reps: number | null;
  completed: boolean;
}

export interface FoodEntry {
  id: string;
  user_id: string;
  date: string;
  meal_type: string | null;
  name: string;
  grams: number | null;
  kcal: number | null;
  protein: number | null;
  fat: number | null;
  carbs: number | null;
  photo_path: string | null;
}
