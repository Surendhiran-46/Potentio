import { getDatabase, initializeDatabase, openDatabase } from './db';
import { calculateHabitSummary } from '@/src/features/habits/habitLogic';
import type { HabitDayDetails, HabitDaySummary, HabitSection, HabitStatus } from '@/src/types/habit';

// Initial habit definitions to seed into the database
const initialHabits = [
  { id: 'wake_up_before_630', title: 'Wake up before 6:30', section_id: 'morning_routine', weight: 20, sort_order: 1 },
  { id: 'gym_bath', title: 'Gym + Bath', section_id: 'morning_routine', weight: 20, sort_order: 2 },
  { id: 'breakfast', title: 'Breakfast', section_id: 'morning_routine', weight: 10, sort_order: 3 },
  { id: 'work', title: 'Work', section_id: 'work_meals', weight: 30, sort_order: 1 },
  { id: 'lunch', title: 'Lunch', section_id: 'work_meals', weight: 10, sort_order: 2 },
  { id: 'dinner', title: 'Dinner', section_id: 'work_meals', weight: 10, sort_order: 3 },
];

const sectionTitles: Record<string, string> = {
  morning_routine: 'Morning Routine',
  work_meals: 'Work & Meals',
};

function getTodayDate(): string {
  const today = new Date();
  return today.toISOString().split('T')[0];
}

function getRecentDates(days: number): string[] {
  const dates: string[] = [];
  const today = new Date();

  for (let index = 0; index < days; index += 1) {
    const date = new Date(today);
    date.setDate(today.getDate() - index);
    dates.push(date.toISOString().split('T')[0]);
  }

  return dates;
}

export async function initializeHabitPersistence(): Promise<void> {
  await openDatabase();
  await initializeDatabase();
  await seedHabits();
  await ensureTodayStatuses();
}

export async function seedHabits(): Promise<void> {
  const db = await getDatabase();

  const result = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM habits'
  );

  if (result && result.count > 0) {
    return;
  }

  const now = new Date().toISOString();

  for (const habit of initialHabits) {
    await db.runAsync(
      'INSERT INTO habits (id, title, section_id, weight, sort_order, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      [habit.id, habit.title, habit.section_id, habit.weight, habit.sort_order, now]
    );
  }
}

export async function ensureTodayStatuses(): Promise<void> {
  const db = await getDatabase();
  const today = getTodayDate();

  const habits = await db.getAllAsync<{ id: string }>(
    'SELECT id FROM habits'
  );

  for (const habit of habits) {
    const existing = await db.getFirstAsync(
      'SELECT status FROM daily_habit_statuses WHERE habit_id = ? AND target_date = ?',
      [habit.id, today]
    );

    if (!existing) {
      const now = new Date().toISOString();
      await db.runAsync(
        'INSERT INTO daily_habit_statuses (habit_id, target_date, status, updated_at) VALUES (?, ?, ?, ?)',
        [habit.id, today, 'pending', now]
      );
    }
  }
}

export async function loadTodayHabitSections(): Promise<HabitSection[]> {
  const today = getTodayDate();

  return loadHabitSectionsForDate(today);
}

export async function loadHabitSectionsForDate(targetDate: string): Promise<HabitSection[]> {
  const db = await getDatabase();

  const rows = await db.getAllAsync<{
    id: string;
    title: string;
    section_id: string;
    weight: number;
    sort_order: number;
    status: HabitStatus;
  }>(
    `SELECT h.id, h.title, h.section_id, h.weight, h.sort_order, d.status
     FROM habits h
     LEFT JOIN daily_habit_statuses d ON h.id = d.habit_id AND d.target_date = ?
     ORDER BY h.section_id, h.sort_order`,
    [targetDate]
  );

  const sectionsMap = new Map<string, HabitSection>();

  for (const row of rows) {
    if (!sectionsMap.has(row.section_id)) {
      sectionsMap.set(row.section_id, {
        id: row.section_id,
        title: sectionTitles[row.section_id] || row.section_id,
        habits: [],
      });
    }

    const section = sectionsMap.get(row.section_id)!;
    section.habits.push({
      id: row.id,
      title: row.title,
      status: row.status || 'pending',
      weight: row.weight,
    });
  }

  return Array.from(sectionsMap.values());
}

export async function loadRecentHabitSummaries(days = 7): Promise<HabitDaySummary[]> {
  const dates = getRecentDates(days);
  const summaries: HabitDaySummary[] = [];

  for (const date of dates) {
    const sections = await loadHabitSectionsForDate(date);
    const summary = calculateHabitSummary(sections);

    summaries.push({
      date,
      score: summary.score,
      completedHabits: summary.completedHabits,
      totalHabits: summary.totalHabits,
    });
  }

  return summaries;
}

export async function loadHabitDayDetails(targetDate: string): Promise<HabitDayDetails> {
  const sections = await loadHabitSectionsForDate(targetDate);
  const summary = calculateHabitSummary(sections);

  return {
    date: targetDate,
    score: summary.score,
    completedHabits: summary.completedHabits,
    totalHabits: summary.totalHabits,
    sections,
  };
}

export async function updateHabitStatus(
  habitId: string,
  newStatus: HabitStatus
): Promise<void> {
  const db = await getDatabase();
  const today = getTodayDate();
  const now = new Date().toISOString();

  await db.runAsync(
    `UPDATE daily_habit_statuses 
     SET status = ?, updated_at = ? 
     WHERE habit_id = ? AND target_date = ?`,
    [newStatus, now, habitId, today]
  );
}
