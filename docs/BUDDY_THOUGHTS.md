# BUDDY THOUGHTS

## Current State

Potentio is a multi-screen Expo Router React Native app with SQLite persistence driven by a centralised Day Engine. The app uses bottom tabs for Home, History, and Settings plus a read-only History Detail route. The Day Engine (`src/features/engine/dayEngine.ts`) resolves the active discipline day, creates status rows on demand, centralises date formatting, and provides an atomic `ensureActiveDayReady()` call that all screens use on mount. The repository layer accepts explicit date parameters, keeping all date calculation in one place. The Home dashboard loads habits from SQLite for the active day, supports tap-to-cycle statuses, and persists updates immediately.

## Architectural Notes

**Day Engine** (`src/features/engine/dayEngine.ts`): The single source of truth for all discipline-date logic. `getActiveDayDate()` returns the current discipline date as `YYYY-MM-DD` using a midnight rollover boundary. `ensureActiveDayReady()` atomically opens the database, seeds habit definitions, and creates today's status rows. `getRecentDatesWindow()` generates backward-looking date arrays for history queries. All screen-level date formatting (`formatDateShort`, `formatDateLong`, `getActiveDayDisplay`) is centralised here. The rollover hour is a single constant (`ROLLOVER_HOUR = 0`) that can be changed later without touching any other code.

**Database Layer** (`src/database/`): `db.ts` handles SQLite initialisation. `habitsRepository.ts` provides all SQL queries but no longer calculates dates; every function that needs a date explicitly receives it as a `targetDate` parameter. This keeps the repository pure and testable.

**Navigation Layer**: Root stack for the tab group and history detail route. Tab bar uses Unicode symbols for clarity.

**Screen Layer**: All screens call `ensureActiveDayReady()` on mount before loading their data. Home uses `getActiveDayDate()` when persisting a status update. History passes `getRecentDatesWindow(7)` into the repository. Day details use `formatDateLong` from the engine.

**Separation of Concerns**: `HabitCard` remains presentational. Interaction and persistence live in screens. Habit calculations live in `habitLogic.ts`. Date logic lives in `dayEngine.ts`. SQL lives in the repository.

## Technical Debt

1. History screens derive summaries from available `daily_habit_statuses` rows; dates without persisted status rows fall through to a join with `NULL` status, which resolves as `pending` via a coalesce fallback in the query consumer.
2. Error handling remains minimal — mostly console logging with simple screen-level error messages.
3. Section titles are hardcoded in a lookup object in the repository instead of a section table.
4. No schema versioning or migration system yet.

## Next Recommended Steps

1. Implement day rollover detection with a lightweight last-used-date check so the app can snapshot or reset statuses seamlessly across discipline-day boundaries.
2. Add immutable past-day enforcement so history-day statuses cannot be updated through any path.
3. Add a `user_settings` table with persisted day-end time once the rollover behaviour is stable.
4. Introduce Drizzle for type-safe schema management once more tables (settings, streaks, etc.) are needed.
5. Introduce streak calculation after history semantics and rollover are fully defined.

## Things To Avoid

- Do not add Zustand while screens continue to manage their own local state on mount.
- Do not implement cloud sync, auth, or social features before local persistence is stable.
- Do not add templates, notes, or analytics without clear use cases.
- Do not put date calculation logic into screens or the repository; it belongs in the Day Engine.
- Do not allow History Detail editing until immutable past-day rules are explicitly designed and enforced.
- Avoid complex migrations; use simple pragmas and assume a fresh database install for now.
