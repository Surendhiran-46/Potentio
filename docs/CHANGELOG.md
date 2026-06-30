# CHANGE-LOG
> Keep Updated about the project changes

## 12/06/2026

### 11:00 PM IST - Initial Setup

- Created the `src` foundation directories for components, constants, types, and habits feature code.
- Added a reusable `HabitCard` component.
- Added shared habit TypeScript types in `src/types/habit.ts`.
- Added grouped mock habit data in `src/constants/mockHabits.ts`.
- Updated `app/index.tsx` to render habit sections dynamically from mock data.
- Added a weighted daily score card based on habit completion state.
- Kept the implementation simple with React Native, TypeScript, and `StyleSheet` only.
- Removed the unused Expo starter Explore tab.
- Removed the unused starter overlay route.
- Removed unused starter themed components, hooks, constants, and React logo assets.
- Removed empty starter folders after cleanup.

## 13/06/2026

### 03:16 PM IST - Habit Status System

- Added `HabitStatus` with `pending`, `completed`, `missed`, and `locked` states.
- Replaced habit completion booleans with status-based mock data.
- Updated `HabitCard` to show distinct visuals for each habit status.
- Updated the daily score calculation so only `completed` habits contribute weight.

### 03:44 PM IST - Local Habit Interactivity

- Added local screen state for habit sections on the dashboard.
- Wrapped habits with `Pressable` while preserving `HabitCard` as the visual component.
- Added tap cycling from `pending` to `completed` to `missed` to `pending`.
- Kept `locked` habits immutable.
- Updated the daily score to recalculate immediately from local state.
- Added subtle pressed-state feedback for tappable habits.

## 14/06/2026

### 05:21 PM IST - SQLite Persistence Sprint

- Introduced Expo SQLite for local persistence.
- Created `src/database/db.ts` for database initialization and table creation.
- Created `src/database/habitsRepository.ts` with clean repository API.
- Designed minimal MVP schema: `habits` table for definitions, `daily_habit_statuses` for daily state.
- Seeded habit definitions from mock data into database on first run.
- Implemented automatic daily status row creation for today's date.
- Refactored `app/index.tsx` to load habits from SQLite on mount.
- Ensured tap interactions immediately update local state and persist to database.
- Preserved current section rendering, status system, and score calculation.
- App now survives restart with persisted habit statuses.

## 21/06/2026

### 08:10 PM IST - Productization Sprint

- Added Expo Router bottom tab navigation with Home, History, and Settings tabs.
- Moved the persisted dashboard into `app/(tabs)/index.tsx`.
- Refactored Home into a dark-first product dashboard with quick stats and today's habit sections.
- Added `app/(tabs)/history.tsx` showing the most recent 7 days from SQLite-backed status data.
- Added tappable history cards that navigate to read-only day details.
- Added `app/history/[date].tsx` for date-specific score and final habit statuses.
- Added `app/(tabs)/settings.tsx` with Theme, Day End Time, and App Version placeholders.
- Added shared habit summary/detail types and habit logic helpers.
- Added repository queries for recent summaries and day details while keeping SQL out of screens.
- Updated habit cards to match the new dark-first product UI.

## 30/06/2026

### 10:24 PM IST - Daily Engine Sprint

- Created `src/features/engine/dayEngine.ts` as the single source of truth for all discipline-date calculations.
- Day Engine resolves the active day date using a midnight rollover boundary (configurable later to any hour).
- Day Engine provides `ensureActiveDayReady()` which atomically opens the database, seeds habits, and creates today's status rows.
- Day Engine centralizes all date formatting (`formatDateShort`, `formatDateLong`, `getActiveDayDisplay`) eliminating inline `toLocaleDateString` calls across screens.
- Refactored `habitsRepository.ts` to accept date parameters instead of calculating today internally.
- Removed inline `getTodayDate()` and `getRecentDates()` from repository; now uses Day Engine.
- Repository functions `ensureTodayStatuses`, `updateHabitStatus` now require explicit `targetDate` parameter.
- Home screen consumes `ensureActiveDayReady()` and `getActiveDayDisplay()` from Day Engine.
- Home screen header hierarchy improved: date rendered as greeting line above product title.
- History screen consumes `ensureActiveDayReady()`, `getRecentDatesWindow()`, and `formatDateShort()`.
- History detail screen consumes `formatDateLong()`.
- Added Unicode-Symbol tab icons for Home, History, and Settings tabs.
- Home screen `updateHabitStatus` call now passes the resolved active date explicitly.
