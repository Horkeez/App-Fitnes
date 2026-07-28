// Моки, чтобы приложение сразу открывалось и работало визуально.
// Дальше каждый блок помечен TODO — там будет реальный запрос к Supabase
// по таблицам из schema.sql вместо этого массива.

export interface MockSet {
  weight: number;
  reps: number;
  prevWeight: number;
  prevReps: number;
}

export interface MockTemplate {
  id: string;
  name: string;
  muscleGroup: string;
  exerciseName: string;
  sets: MockSet[];
  restEnabled: boolean;
  restDuration: number; // секунды
}

// TODO: заменить на SELECT из workout_templates + template_exercises + template_sets
export const templates: MockTemplate[] = [
  {
    id: 'chest-day',
    name: 'День груди',
    muscleGroup: 'ГРУДЬ',
    exerciseName: 'Жим штанги лёжа',
    restEnabled: true,
    restDuration: 90,
    sets: [
      { weight: 80, reps: 12, prevWeight: 80, prevReps: 12 },
      { weight: 85, reps: 10, prevWeight: 82.5, prevReps: 10 },
      { weight: 100, reps: 8, prevWeight: 95, prevReps: 8 },
    ],
  },
  {
    id: 'back-day',
    name: 'День спины',
    muscleGroup: 'СПИНА',
    exerciseName: 'Тяга штанги в наклоне',
    restEnabled: true,
    restDuration: 90,
    sets: [
      { weight: 60, reps: 10, prevWeight: 57.5, prevReps: 10 },
      { weight: 60, reps: 10, prevWeight: 57.5, prevReps: 10 },
    ],
  },
  {
    id: 'legs-day',
    name: 'День ног',
    muscleGroup: 'НОГИ',
    exerciseName: 'Приседания со штангой',
    restEnabled: true,
    restDuration: 120,
    sets: [
      { weight: 100, reps: 8, prevWeight: 95, prevReps: 8 },
      { weight: 100, reps: 8, prevWeight: 95, prevReps: 8 },
    ],
  },
];

export interface MockCalendarEvent {
  day: number; // число месяца (июль 2026, для мок-данных)
  title: string;
  color: string;
  templateId?: string; // если событие — тренировка, ссылается на шаблон
}

// TODO: заменить на SELECT из calendar_events за выбранный месяц
export const calendarEvents: MockCalendarEvent[] = [
  { day: 1, title: 'Тренировка', color: '#1D9E75', templateId: 'chest-day' },
  { day: 3, title: 'Тренировка', color: '#1D9E75', templateId: 'back-day' },
  { day: 6, title: 'Бассейн', color: '#378ADD' },
  { day: 8, title: 'Тренировка', color: '#1D9E75', templateId: 'legs-day' },
  { day: 13, title: 'СПА', color: '#7F77DD' },
  { day: 17, title: 'Тренировка', color: '#1D9E75', templateId: 'chest-day' },
  { day: 17, title: 'Бассейн', color: '#378ADD' },
  { day: 20, title: 'Тренировка', color: '#1D9E75', templateId: 'back-day' },
  { day: 24, title: 'Тренировка', color: '#1D9E75', templateId: 'legs-day' },
  { day: 28, title: 'День груди', color: '#1D9E75', templateId: 'chest-day' },
  { day: 28, title: 'Бассейн', color: '#378ADD' },
];

export const TODAY = 28; // для демонстрации: «сегодня» в моках — 28 июля 2026

// TODO: заменить на SELECT из profiles
export const mockProfile = {
  name: 'Алексей',
  goal: 'Набор массы',
  sex: 'Мужской',
  age: 28,
  heightCm: 182,
  weightKg: 78.5,
  targetKcal: 2600,
  targetProtein: 160,
  targetFat: 80,
  targetCarbs: 300,
};
