import * as SQLite from 'expo-sqlite';

let db: SQLite.SQLiteDatabase | null = null;

export async function openDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (db) {
    return db;
  }

  db = await SQLite.openDatabaseAsync('potentio.db');
  return db;
}

export async function initializeDatabase(): Promise<void> {
  const database = await openDatabase();

  await database.execAsync(`
    PRAGMA journal_mode = WAL;
  `);

  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS habits (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      section_id TEXT NOT NULL,
      weight INTEGER NOT NULL,
      sort_order INTEGER NOT NULL,
      available_from_time TEXT,
      due_by_time TEXT,
      created_at TEXT NOT NULL
    );
  `);

  // Add schedule columns to existing databases that lack them
  await database.execAsync(`
    ALTER TABLE habits ADD COLUMN available_from_time TEXT;
  `).catch(() => {});
  await database.execAsync(`
    ALTER TABLE habits ADD COLUMN due_by_time TEXT;
  `).catch(() => {});

  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS daily_habit_statuses (
      habit_id TEXT NOT NULL,
      target_date TEXT NOT NULL,
      status TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE(habit_id, target_date)
    );
  `);
}

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!db) {
    throw new Error('Database not initialised. Call openDatabase() first.');
  }
  return db;
}
