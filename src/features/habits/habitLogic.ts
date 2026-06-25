import type { HabitSection, HabitStatus } from '@/src/types/habit';

export const nextHabitStatus: Record<Exclude<HabitStatus, 'locked'>, HabitStatus> = {
  pending: 'completed',
  completed: 'missed',
  missed: 'pending',
};

export function calculateHabitSummary(sections: HabitSection[]) {
  const habits = sections.flatMap((section) => section.habits);
  const totalWeight = habits.reduce((total, habit) => total + habit.weight, 0);
  const completedWeight = habits.reduce((total, habit) => {
    return habit.status === 'completed' ? total + habit.weight : total;
  }, 0);
  const completedHabits = habits.filter((habit) => habit.status === 'completed').length;
  const score = totalWeight === 0 ? 0 : Math.round((completedWeight / totalWeight) * 100);

  return {
    completedHabits,
    completedWeight,
    score,
    totalHabits: habits.length,
    totalWeight,
  };
}
