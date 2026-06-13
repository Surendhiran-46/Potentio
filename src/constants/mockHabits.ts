import type { HabitSection } from '@/src/types/habit';

export const mockHabitSections: HabitSection[] = [
  {
    id: 'morning-routine',
    title: 'Morning Routine',
    habits: [
      {
        id: 'wake-up-before-630',
        title: 'Wake up before 6:30',
        status: 'completed',
        weight: 20,
      },
      {
        id: 'gym-bath',
        title: 'Gym + Bath',
        status: 'completed',
        weight: 20,
      },
      {
        id: 'breakfast',
        title: 'Breakfast',
        status: 'completed',
        weight: 10,
      },
    ],
  },
  {
    id: 'work-meals',
    title: 'Work & Meals',
    habits: [
      {
        id: 'work',
        title: 'Work',
        status: 'completed',
        weight: 30,
      },
      {
        id: 'lunch',
        title: 'Lunch',
        status: 'completed',
        weight: 10,
      },
      {
        id: 'dinner',
        title: 'Dinner',
        status: 'locked',
        weight: 10,
      },
    ],
  },
];
