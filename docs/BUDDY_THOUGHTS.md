# BUDDY THOUGHTS

## Current State

Potentio is a multi-screen Expo Router React Native app with SQLite persistence driven by a centralised Day Engine and a scheduling layer. The app uses bottom tabs for Home, History, and Settings plus a read-only History Detail route. The Day Engine (`src/features/engine/dayEngine.ts`) resolves the active discipline day, ensures status rows exist, and centralises date formatting. The scheduling layer (`src/features/schedule/scheduleEngine.ts`) determines the current focus habit based on availability windows and the current time. Each habit now carries optional `availableFromTime` and `dueByTime` metadata stored in the database and displayed on the card. The Home dashboard shows a Current Focus card above the score panel and habit sections.

## Architectural Notes

**Day Engine** (`src/features/engine/dayEngine.ts`): Single source of truth for all discipline-date logic. `getActiveDayDate()` returns the current discipline date using a midnight rollover boundary. `ensureActiveDayReady()` atomically opens the database, seeds habits, and creates today's status rows. All UI date formatting is centralised here.

**Database Layer** (`src/database/`): `db.ts` handles SQLite initialisation with `available_from_time` and `due_by_time` columns on the `habits` table. `habitsRepository.ts` accepts explicit date parameters for all queries and now maps schedule columns into the `Habit` type. Seed data includes schedule windows for all six habits.

**Schedule Engine** (`src/features/schedule/scheduleEngine.ts`): Reusable, screen-independent scheduling logic. `determineFocus(habits)` compares `getCurrentHHMM()` against each habit's time window and returns a typed focus result: `current` for an available pending habit, `upcoming` for the next pending habit, `complete` when all habits are done, or `waiting` when all pending habits have passed their due time. Screens never inline time comparison logic.

**Screen Layer**: Home dashboard calls `determineFocus()` on every render using the loaded habit sections and renders a contextual Current Focus card. The card is tappable for current habits, read-only for upcoming. HabitCards display schedule metadata when present. History detail passes schedule data through for read-only display.

**Habit Management Screen**: Settings now links to a Manage Habits screen that lists all habit definitions. Tapping a habit opens an Edit Habit screen with form fields for title, section, weight, and schedule window. Changes are persisted directly to SQLite and reflected on Home/History screens on tab focus.

**Schedule Engine**: Fixed edge case where habits with null schedule fields (available anytime) incorrectly fell through to the `complete` state. Now treats them as always available.

## Technical Debt

1. History screens derive summaries from available `daily_habit_statuses` rows; dates without persisted status rows fall through to null-status joins which resolve as `pending`.
2. The schedule engine does not yet consider `locked` or `missed` statuses in its focus algorithm — only `pending` habits are evaluated.
3. No day-rollover detection across sessions.
4. No immutable past-day enforcement beyond read-only history UI.
5. Section titles remain hardcoded in the repository instead of a section table.
6. No schema versioning or migration system; ALTER TABLE is used with silent catch for existing columns.
7. No create habit or delete habit functionality — only editing existing seed definitions.

## Next Recommended Steps

1. **Locking Engine**: Introduce automatic habit locking when the current time passes the `due_by_time` window, transitioning `pending` habits to `missed`.
2. **Day Rollover**: Detect the last active date, reset/snapshot statuses on first launch of a new discipline day.
3. **Settings Persistence**: Add a `user_settings` table for configurable day-end time and timezone.
4. **Create Habit**: Add a screen to create new habit definitions from the Manage Habits screen.
5. **Drizzle ORM**: Introduce when schema complexity grows beyond raw SQL manageability.
6. **Streak Calculation**: Implement after history semantics and rollover are fully defined.

## Things To Avoid

- Do not add Zustand while screens continue to manage their own local state on mount.
- Do not implement cloud sync, auth, or social features before local persistence is stable.
- Do not add templates, notes, or analytics without clear use cases.
- Do not put date or time calculation logic into screens or the repository; it belongs in the Day Engine or Schedule Engine.
- Do not allow History Detail editing until immutable past-day rules are explicitly designed and enforced.
- Do not over-engineer the schedule engine with recurrence, timezone math, or DST handling before the basic discipline-day system is proven.
