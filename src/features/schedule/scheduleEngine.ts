import type { Habit } from '@/src/types/habit';

function getCurrentHHMM(): string {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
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

export function determineFocus(habits: Habit[]): FocusResult {
  const now = getCurrentHHMM();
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
      return true; // no schedule at all — always available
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
