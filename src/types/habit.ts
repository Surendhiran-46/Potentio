export type HabitStatus = 'pending' | 'completed' | 'missed' | 'locked';

export type Habit = {
  id: string;
  title: string;
  status: HabitStatus;
  weight: number;
  availableFromTime: string | null;
  dueByTime: string | null;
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

export type HabitDefinition = {
  id: string;
  title: string;
  sectionId: string;
  weight: number;
  sortOrder: number;
  availableFromTime: string | null;
  dueByTime: string | null;
};

export type HabitDayDetails = HabitDaySummary & {
  sections: HabitSection[];
};
