# Potentio Engineering Guidelines

## Project Philosophy

Potentio is a strict, behavior-focused habit tracking system designed around accountability, consistency, and anti-cheat principles.

The app prioritizes:

* behavioral integrity
* maintainable architecture
* modular scalability
* calm premium UX
* local-first reliability

Avoid:

* unnecessary complexity
* premature optimization
* excessive abstractions
* dopamine-style gamification

The system should feel intentional, structured, and disciplined.

---

# Core Tech Stack

* React Native
* Expo
* TypeScript
* Expo Router
* NativeWind
* Zustand
* Expo SQLite
* Drizzle ORM
* Expo Notifications

---

# Architecture Rules

## 1. Feature-Based Structure

Organize code by feature/domain rather than by file type.

Preferred structure:

src/
features/
components/
db/
hooks/
utils/
constants/
types/

Avoid large global folders with unrelated logic.

---

## 2. Keep Components Small

Prefer:

* reusable UI components
* focused business logic
* small composable hooks

Avoid:

* giant screen files
* deeply nested logic
* duplicated state

---

## 3. Database Philosophy

Separate:

* static definitions
* transactional logs
* derived daily aggregates

Avoid mixing:

* UI state
* database state
* derived calculations

---

## 4. State Management

Use Zustand minimally and intentionally.

Global state only for:

* active day
* habit state
* app settings
* derived summaries

Avoid storing unnecessary UI state globally.

---

## 5. Time System Rules

Potentio uses a discipline-day system.

Important:

* habit target date is separate from completion timestamp
* time-locked habits must respect validation windows
* expired habits become immutable
* past days cannot be edited

All date/time logic must be deterministic and centralized.

---

## 6. UI Philosophy

The UI should feel:

* premium
* minimal
* calm
* focused

Avoid:

* clutter
* bright distracting colors
* excessive animations
* childish gamification

Animations should enhance clarity, not distract.

---

## 7. Implementation Style

Prefer:

* readable code
* explicit naming
* predictable flow
* beginner-readable architecture

Avoid:

* unnecessary abstractions
* clever one-liners
* premature optimization
* overengineering

---

## 8. AI Collaboration Rules

When generating code:

* explain architectural reasoning
* avoid hidden magic
* avoid unnecessary dependencies
* prefer explicit implementation
* preserve existing architecture patterns

Large features should be implemented incrementally in vertical slices.

Do not rewrite unrelated files unless necessary.

---

## 9. MVP Priorities

Priority order:

1. Stable architecture
2. Reliable habit tracking
3. Immutable locking system
4. Scoring engine
5. Streak system
6. History system
7. Notifications
8. Analytics
9. Polish

Do not prematurely implement:

* cloud sync
* auth systems
* social features
* AI coaching
* advanced analytics

---

## 10. Engineering Principle

Potentio is not a casual productivity app.

It is a behavioral operating system focused on truthful self-tracking and disciplined consistency.
