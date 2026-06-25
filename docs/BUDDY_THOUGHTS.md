# BUDDY THOUGHTS

## Current State

Potentio is now a multi-screen Expo Router React Native app with SQLite persistence. The app uses bottom tabs for Home, History, and Settings, plus a read-only History Detail route at `app/history/[date].tsx`. Home loads today's habit sections from SQLite, keeps them in local screen state, supports tap-to-cycle statuses, and persists updates. History shows recent 7-day summaries from SQLite data, and day details show final read-only habit statuses for a selected date.

## Architectural Notes

**Database Layer**: `src/database/db.ts` handles SQLite initialization and table creation using direct SQL (no Drizzle yet). `src/database/habitsRepository.ts` provides the repository API for seeding definitions, ensuring today's statuses, loading today's sections, loading recent day summaries, loading day details, and updating statuses. All SQL stays centralized in the repository; screens do not execute queries directly.

**Navigation Layer**: `app/_layout.tsx` owns the root stack. `app/(tabs)/_layout.tsx` owns bottom tabs for Home, History, and Settings. `app/history/[date].tsx` lives outside the tab group so details can open as a focused read-only route.

**Screen Layer**: `app/(tabs)/index.tsx` manages local habit-section state and calls repository initialization/loading on mount. On habit tap, the screen updates local state immediately and persists asynchronously to SQLite. History and details screens are read-only consumers of repository data.

**Separation of Concerns**: `HabitCard` remains presentational. Interaction logic and persistence are owned by screens. Shared habit calculations and status cycling live in `src/features/habits/habitLogic.ts`.

**Date Handling**: Today's date is computed using `new Date().toISOString().split('T')[0]` to generate `YYYY-MM-DD` strings. This is centralized in the repository and called consistently.

## Technical Debt

1. Date string formatting remains basic and should be centralized before discipline-day, rollover, or timezone rules are added.
2. History currently derives from available `daily_habit_statuses`; missing past status rows appear as pending through the join behavior.
3. Error handling is minimal and mostly console-based with simple screen messages.
4. Section titles are hardcoded in `sectionTitles`; this is acceptable for MVP but may need a section table later.

## Next Recommended Steps

1. Add deterministic discipline-day utilities before implementing rollover or time locking.
2. Ensure daily rows exist for viewed history dates if the product should display actual persisted day snapshots rather than join-derived pending rows.
3. Add simple settings persistence for theme and day-end time once the behavior is defined.
4. Add migrations or schema versioning before changing the SQLite schema further.
5. Introduce streaks only after history semantics and day rollover are stable.

## Things To Avoid

- Do not add Zustand yet. Screen-local state is sufficient while there is one dashboard.
- Do not implement cloud sync, auth, or social features before local persistence is stable.
- Do not add templates, notes, or analytics without clear use cases.
- Do not replicate habit definitions between mock data and the database; the database is now the source of truth.
- Do not execute SQL directly from screen files; all queries must go through the repository.
- Avoid complex migrations; use simple pragmas and assume a fresh database install for now.
- Avoid exposing raw database instances outside of `src/database/`; use repository functions only.
- Do not allow History Detail editing until immutable past-day rules are explicitly designed.
