import type { Habit } from '@/src/types/habit';

export function getCurrentHHMM(date?: Date): string {
  const d = date ?? new Date();
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

function isTimeBetween(time: string, start: string, end: string): boolean {
  return time >= start && time <= end;
}

export type FocusResult =
  | { type: 'current'; habit: Habit }
  | { type: 'upcoming'; habit: Habit }
  | { type: 'complete' }
  | { type: 'waiting'; habit?: Habit };

export function determineFocus(habits: Habit[], nowHHMM?: string): FocusResult {
  const now = nowHHMM ?? getCurrentHHMM();
  const pendingHabits = habits.filter((habit) => habit.status === 'pending');

  if (pendingHabits.length === 0) {
    return { type: 'complete' };
  }

  const available = pendingHabits.filter(
    (habit) => {
      if (habit.availableFromTime && habit.dueByTime) {
        return isTimeBetween(now, habit.availableFromTime, habit.dueByTime);
      }
      if (habit.availableFromTime && !habit.dueByTime) {
        return now >= habit.availableFromTime;
      }
      if (!habit.availableFromTime && habit.dueByTime) {
        return now <= habit.dueByTime;
      }
      return true;
    }
  );

  if (available.length > 0) {
    return { type: 'current', habit: available[0] };
  }

  const upcoming = pendingHabits.filter(
    (habit) => habit.availableFromTime && habit.availableFromTime > now
  );

  if (upcoming.length > 0) {
    return { type: 'upcoming', habit: upcoming[0] };
  }

  const waiting = pendingHabits.find(
    (habit) => habit.dueByTime && habit.dueByTime < now
  );

  if (waiting) {
    return { type: 'waiting', habit: waiting };
  }

  return { type: 'complete' };
}

export function isHabitExpired(habit: Habit, nowHHMM: string): boolean {
  return habit.status === 'pending' && !!habit.dueByTime && nowHHMM > habit.dueByTime;
}
