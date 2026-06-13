# Done Tasks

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
