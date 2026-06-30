import { initializeDatabase, openDatabase } from '@/src/database/db';
import { ensureTodayStatuses, seedHabits } from '@/src/database/habitsRepository';

// Rollover hour – currently midnight (0).
// Change this value to support configurable discipline boundaries later.
const ROLLOVER_HOUR = 0;

function getSystemDate(): Date {
  return new Date();
}

function applyRollover(raw: Date): Date {
  const date = new Date(raw);
  const hour = date.getHours();

  if (hour < ROLLOVER_HOUR) {
    date.setDate(date.getDate() - 1);
  }

  return date;
}

function formatISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getActiveDayDate(): string {
  const now = getSystemDate();
  const disciplined = applyRollover(now);
  return formatISODate(disciplined);
}

export function getActiveDayDisplay(): string {
  const now = getSystemDate();
  const disciplined = applyRollover(now);

  return disciplined.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateShort(dateStr: string): string {
  const parsed = new Date(`${dateStr}T00:00:00`);
  return parsed.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateLong(dateStr: string): string {
  const parsed = new Date(`${dateStr}T00:00:00`);
  return parsed.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getRecentDatesWindow(days: number): string[] {
  const dates: string[] = [];
  const today = getSystemDate();

  for (let index = 0; index < days; index += 1) {
    const date = new Date(today);
    date.setDate(today.getDate() - index);
    dates.push(formatISODate(date));
  }

  return dates;
}

export async function ensureActiveDayReady(): Promise<string> {
  await openDatabase();
  await initializeDatabase();
  await seedHabits();

  const activeDate = getActiveDayDate();
  await ensureTodayStatuses(activeDate);

  return activeDate;
}
