export type HabitStatus = 'pending' | 'completed' | 'missed' | 'locked';

export type Habit = {
  id: string;
  title: string;
  status: HabitStatus;
  weight: number;
};

export type HabitSection = {
  id: string;
  title: string;
  habits: Habit[];
};

export type HabitDaySummary = {
  date: string;
  score: number;
  completedHabits: number;
  totalHabits: number;
};

export type HabitDayDetails = HabitDaySummary & {
  sections: HabitSection[];
};
