# BUDDY THOUGHTS

## Current State

Potentio is a multi-screen Expo Router React Native app with SQLite persistence driven by a centralised Day Engine and a scheduling layer. The app uses bottom tabs for Home, History, and Settings plus read-only History Detail, Manage Habits, and Edit Habit routes. A lightweight reactive layer (`src/store/useReactiveStore.ts`) enables cross-screen invalidation via version counters without a full global state store. A shared clock hook (`src/hooks/useClock.ts`) provides time-reactive rendering at 30-second granularity for schedule-dependent UI.

## Architectural Notes

**Day Engine** (`src/features/engine/dayEngine.ts`): Single source of truth for all discipline-date logic. `getActiveDayDate()` returns the current discipline date using a midnight rollover boundary. `ensureActiveDayReady()` atomically opens the database, seeds habits, and creates today's status rows. All UI date formatting is centralised here.

**Database Layer** (`src/database/`): `db.ts` handles SQLite initialisation with `available_from_time` and `due_by_time` columns on the `habits` table. `habitsRepository.ts` accepts explicit date parameters for all queries. Seed data includes schedule windows for all six habits. Repository functions own SQL/persistence only — version counter bumps are the caller's responsibility.

**Reactive Store** (`src/store/useReactiveStore.ts`): Lightweight pub/sub built on `useSyncExternalStore`. Exposes `useReactiveStore()` hook returning `habitsVersion` and `statusesVersion` counters. Non-hook `markHabitsChanged()` / `markStatusesChanged()` are called from the caller layer (screens) after mutations — repositories never import the store. No screens store business state here — only invalidation signals.

**Clock Hook** (`src/hooks/useClock.ts`): Single `setInterval` at 30 seconds providing a reactive `Date` to consuming screens. `determineFocus()` accepts an optional `nowHHMM` parameter so it can be driven by the clock hook instead of evaluating `new Date()` internally.

**Schedule Engine** (`src/features/schedule/scheduleEngine.ts`): `determineFocus(habits, nowHHMM)` compares the provided time against each habit's window and returns a typed focus result. `getCurrentHHMM(date)` is exported for external use. `isHabitExpired(habit, nowHHMM)` provides a pure-function check for derived display purposes.

**Time Picker** (`src/components/TimePickerField.tsx`): Custom modal component with dark theme. Displays hours (00–23) and minutes (00/15/30/45) in scrollable columns. Returns HH:mm string. Used in the Edit Habit screen for schedule fields.

**Screen Layer**: Home uses `useClock()` so Current Focus, overdue indicators, and score recalculate as time passes. All data-loading screens (`useFocusEffect` + version deps) refetch when relevant versions increment. `habit.status` remains the source of truth in both local state and SQLite; `isOverdue` is a derived display-only flag.

## Technical Debt

1. History screens derive summaries from available `daily_habit_statuses` rows; dates without persisted status rows fall through to null-status joins which resolve as `pending`.
2. The schedule engine does not yet consider `locked` or `missed` statuses in its focus algorithm — only `pending` habits are evaluated.
3. No day-rollover detection across sessions.
4. No immutable past-day enforcement beyond read-only history UI.
5. Section titles remain hardcoded in the repository instead of a section table.
6. No schema versioning or migration system; ALTER TABLE is used with silent catch for existing columns.
7. No create habit or delete habit functionality — only editing existing seed definitions.
8. `isOverdue` is a derived display concept only; no persisted `overdue` status in the database.
9. Clock hook uses a fixed 30-second interval; no pause when app is backgrounded.

## Next Recommended Steps

1. **Locking Engine**: Introduce automatic habit locking when the current time passes the `due_by_time` window, transitioning `pending` habits to `missed` in the database.
2. **Day Rollover**: Detect the last active date, reset/snapshot statuses on first launch of a new discipline day.
3. **Settings Persistence**: Add a `user_settings` table for configurable day-end time and timezone.
4. **Create Habit**: Add a screen to create new habit definitions from the Manage Habits screen.
5. **Drizzle ORM**: Introduce when schema complexity grows beyond raw SQL manageability.
6. **Streak Calculation**: Implement after history semantics and rollover are fully defined.

## Things To Avoid

- Do not implement cloud sync, auth, or social features before local persistence is stable.
- Do not add templates, notes, or analytics without clear use cases.
- Do not put date or time calculation logic into screens or the repository; it belongs in the Day Engine or Schedule Engine.
- Do not allow History Detail editing until immutable past-day rules are explicitly designed and enforced.
- Do not over-engineer the schedule engine with recurrence, timezone math, or DST handling before the basic discipline-day system is proven.
- Do not migrate the reactive store to Zustand while `useSyncExternalStore` meets the need — added dependencies are unnecessary complexity.
