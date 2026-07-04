import { getDatabase } from './db';
import { calculateHabitSummary } from '@/src/features/habits/habitLogic';
import { markStatusesChanged, markHabitsChanged } from '@/src/store/useReactiveStore';
import type { Habit, HabitDayDetails, HabitDaySummary, HabitDefinition, HabitSection, HabitStatus } from '@/src/types/habit';

// Initial habit definitions to seed into the database
const initialHabits = [
  { id: 'wake_up_before_630', title: 'Wake up before 6:30', section_id: 'morning_routine', weight: 20, sort_order: 1, available_from_time: '05:00', due_by_time: '06:30' },
  { id: 'gym_bath', title: 'Gym + Bath', section_id: 'morning_routine', weight: 20, sort_order: 2, available_from_time: '06:30', due_by_time: '09:00' },
  { id: 'breakfast', title: 'Breakfast', section_id: 'morning_routine', weight: 10, sort_order: 3, available_from_time: '07:00', due_by_time: '09:30' },
  { id: 'work', title: 'Work', section_id: 'work_meals', weight: 30, sort_order: 1, available_from_time: '09:00', due_by_time: '17:00' },
  { id: 'lunch', title: 'Lunch', section_id: 'work_meals', weight: 10, sort_order: 2, available_from_time: '12:00', due_by_time: '13:00' },
  { id: 'dinner', title: 'Dinner', section_id: 'work_meals', weight: 10, sort_order: 3, available_from_time: '18:00', due_by_time: '20:00' },
];

export const sectionTitles: Record<string, string> = {
  morning_routine: 'Morning Routine',
  work_meals: 'Work & Meals',
};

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
      'INSERT INTO habits (id, title, section_id, weight, sort_order, available_from_time, due_by_time, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [habit.id, habit.title, habit.section_id, habit.weight, habit.sort_order, habit.available_from_time, habit.due_by_time, now]
    );
  }
}

export async function ensureTodayStatuses(targetDate: string): Promise<void> {
  const db = await getDatabase();

  const habits = await db.getAllAsync<{ id: string }>(
    'SELECT id FROM habits'
  );

  for (const habit of habits) {
    const existing = await db.getFirstAsync(
      'SELECT status FROM daily_habit_statuses WHERE habit_id = ? AND target_date = ?',
      [habit.id, targetDate]
    );

    if (!existing) {
      const now = new Date().toISOString();
      await db.runAsync(
        'INSERT INTO daily_habit_statuses (habit_id, target_date, status, updated_at) VALUES (?, ?, ?, ?)',
        [habit.id, targetDate, 'pending', now]
      );
    }
  }
}

function mapRowToHabit(row: {
  id: string;
  title: string;
  weight: number;
  status: HabitStatus;
  available_from_time: string | null;
  due_by_time: string | null;
}): Habit {
  return {
    id: row.id,
    title: row.title,
    weight: row.weight,
    status: row.status || 'pending',
    availableFromTime: row.available_from_time,
    dueByTime: row.due_by_time,
  };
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
    available_from_time: string | null;
    due_by_time: string | null;
  }>(
    `SELECT h.id, h.title, h.section_id, h.weight, h.sort_order, d.status, h.available_from_time, h.due_by_time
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
    section.habits.push(mapRowToHabit(row));
  }

  return Array.from(sectionsMap.values());
}

export async function loadRecentHabitSummaries(dates: string[]): Promise<HabitDaySummary[]> {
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
  newStatus: HabitStatus,
  targetDate: string
): Promise<void> {
  const db = await getDatabase();
  const now = new Date().toISOString();

  await db.runAsync(
    `UPDATE daily_habit_statuses 
     SET status = ?, updated_at = ? 
     WHERE habit_id = ? AND target_date = ?`,
    [newStatus, now, habitId, targetDate]
  );

  markStatusesChanged();
}

export async function loadAllHabitDefinitions(): Promise<HabitDefinition[]> {
  const db = await getDatabase();

  const rows = await db.getAllAsync<{
    id: string;
    title: string;
    section_id: string;
    weight: number;
    sort_order: number;
    available_from_time: string | null;
    due_by_time: string | null;
  }>(
    'SELECT id, title, section_id, weight, sort_order, available_from_time, due_by_time FROM habits ORDER BY section_id, sort_order'
  );

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    sectionId: row.section_id,
    weight: row.weight,
    sortOrder: row.sort_order,
    availableFromTime: row.available_from_time,
    dueByTime: row.due_by_time,
  }));
}

export async function updateHabitDefinition(
  habitId: string,
  updates: {
    title: string;
    sectionId: string;
    weight: number;
    availableFromTime: string | null;
    dueByTime: string | null;
  }
): Promise<void> {
  const db = await getDatabase();

  await db.runAsync(
    `UPDATE habits 
     SET title = ?, section_id = ?, weight = ?, available_from_time = ?, due_by_time = ?
     WHERE id = ?`,
    [updates.title, updates.sectionId, updates.weight, updates.availableFromTime, updates.dueByTime, habitId]
  );

  markHabitsChanged();
}
