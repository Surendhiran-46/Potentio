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

## 01/07/2026

### HH:MM PM IST - Habit Management Sprint

- Added `HabitDefinition` type for static habit definition data (id, title, sectionId, weight, sortOrder, schedule).
- Added `loadAllHabitDefinitions()` and `updateHabitDefinition()` to the repository layer for querying and persisting habit definition changes.
- Created Manage Habits screen (`app/settings/manage-habits.tsx`) listing all habit definitions with section, weight, and schedule.
- Created Edit Habit screen (`app/settings/edit-habit.tsx`) with form fields for title, section, weight, available_from_time, due_by_time, and save-to-SQLite.
- Added Manage Habits link to the Settings screen under a Habits section.
- Registered `settings/manage-habits` and `settings/edit-habit` routes in root layout.
- Fixed Current Focus card bug: replaced hardcoded `'morning_routine'` sectionId with dynamic section lookup.
- Fixed Current Focus card wording: "All done for now" changed to "All done for today".
- Fixed schedule engine edge case: habits with null schedule fields now treated as always available instead of falling through to the `complete` state.
- Changed Home and History screens from `useEffect` to `useFocusEffect` so habit edits are reflected immediately on tab navigation.

## 02/07/2026

### 12:08 AM IST - Habit Scheduling Sprint

- Extended `habits` table with `available_from_time` and `due_by_time` columns (24-hour HH:mm format).
- Extended `Habit` type with `availableFromTime` and `dueByTime` optional string fields.
- Updated seed data with schedule windows for all six habits (Wake up, Gym, Breakfast, Work, Lunch, Dinner).
- Updated repository queries to select and map schedule columns.
- Created `src/features/schedule/scheduleEngine.ts` as a reusable scheduling utility.
  - `determineFocus()` resolves the active focus: current available habit, upcoming habit, all-complete status, or waiting fallback.
  - Centralises all "now" time comparisons so screens never inline current-time logic.
- Updated `HabitCard` to display the schedule window (`HH:mm – HH:mm`) beneath the habit title.
- Added a Current Focus card to the Home dashboard that shows the next active or upcoming habit.
- Current Focus card is tappable when the habit is currently available, allowing direct status cycling.
- Dashboard shows "All done for now" when every habit is complete.
- History Detail screen passes schedule data through to HabitCard for read-only display.

## 04/07/2026

### HH:MM PM IST - Reactive Experience Follow-up Patch

- Fixed `TimePickerField` empty-string bug: `handleOpen` no longer produces `:00` when the existing value is empty. Safe fallback to `09:00` via guarded array access instead of destructuring defaults.
- Removed invalidation calls (`markStatusesChanged`, `markHabitsChanged`) from `habitsRepository.ts` — repositories now own SQL/persistence only, no longer coupled to the reactive UI layer. Invalidation is triggered at the caller layer instead.
- Moved `markStatusesChanged()` call into Home screen after `updateHabitStatus` succeeds in `handleHabitPress`.
- Moved `markHabitsChanged()` call into Edit Habit screen after `updateHabitDefinition` succeeds in `handleSave`.
- Fixed History Detail display for past-day pending habits: any `pending` habit on a past date now renders with the overdue visual indicator instead of appearing as a normal active pending item.

### 03:00 PM IST - Reactive Experience Sprint

- Created `src/store/useReactiveStore.ts` — lightweight pub/sub reactive store using `useSyncExternalStore`. Provides `habitsVersion` and `statusesVersion` counters that increment when definitions or daily statuses change. Screens subscribe to version changes to trigger clean refetches.
- Created `src/hooks/useClock.ts` — shared clock hook that re-renders every 30 seconds, providing a reactive `now` date for time-sensitive UI without scattering intervals across screens.
- Refactored `src/features/schedule/scheduleEngine.ts`:
  - Exported `getCurrentHHMM()` (accepts optional `Date` for testability).
  - `determineFocus()` now accepts optional `nowHHMM` parameter for external clock driving.
  - Added `isHabitExpired()` utility for derived display status.
- Wired version bumping into `updateHabitStatus()` (bumps `statusesVersion`) and `updateHabitDefinition()` (bumps `habitsVersion`) in `habitsRepository.ts`.
- Home screen (`app/(tabs)/index.tsx`):
  - Uses `useClock()` for minute-level time reactivity — Current Focus and overdue indicators update without navigation.
  - Depends on `statusesVersion` and `habitsVersion` from reactive store to refetch on relevant changes.
  - Uses `useMemo` for derived state (allHabits, summary, focus) to avoid unnecessary recalculations.
  - `waiting` focus type now renders an "Overdue" card instead of `null`.
  - Passes `isOverdue` to HabitCard for time-expired pending habits.
- History screen (`app/(tabs)/history.tsx`) — depends on version counters so summaries refresh after status or definition changes.
- History Detail screen (`app/history/[date].tsx`):
  - Subscribes to version counters for reactive updates.
  - Shows overdue indicator for today's habits when applicable.
- HabitCard (`src/components/HabitCard.tsx`) — added `isOverdue` optional prop. When true, uses amber-coloured "Overdue" label with warm border/badge styling, without mutating the persisted status.
- Created `src/components/TimePickerField.tsx` — custom modal time picker with dark theme. Hours (00–23) and minutes (00/15/30/45) in scrollable columns with Cancel/Done header. Replaces raw `TextInput` time fields.
- Edit Habit screen (`app/settings/edit-habit.tsx`) — replaced raw TextInput time fields with `TimePickerField` components in a side-by-side layout.
- Root layout (`app/_layout.tsx`):
  - Added `contentStyle: { backgroundColor: '#0E0D0C' }` to Stack screen options to eliminate white flash during navigation transitions.
  - Added `expo-system-ui` `setBackgroundColorAsync('#0E0D0C')` call to set the root view background.
  - Set `animation: 'slide_from_right'` for consistent navigation feel.