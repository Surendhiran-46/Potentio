# Potentio

> Designed to unlock your full potential.

Potentio is a discipline-focused habit tracking application built to help users track meaningful daily behaviors with accountability, consistency, and behavioral integrity.

Unlike traditional habit trackers, Potentio is designed around strict anti-cheat principles, time-based validation, immutable history, and weighted scoring systems.

---

## Vision

Potentio is not a productivity checklist.

It is a behavioral operating system designed to help users build discipline through truthful self-tracking and measurable consistency.

Core principles:

* Truth over convenience
* Discipline over dopamine
* Structure over randomness
* Accountability over streak farming
* Progress through consistency

---

## Current Status

🚧 Early MVP Development

Planned:

* Interactive habit completion
* Daily locking system
* SQLite persistence
* Streak tracking
* History view
* Daily notes
* CSV export
* Notifications

---

## Tech Stack

### Frontend

* React Native
* Expo
* TypeScript
* Expo Router

### State Management

* Zustand (planned)

### Database

* Expo SQLite
* Drizzle ORM

### Notifications

* Expo Notifications

### Future Enhancements

* NativeWind
* Charts & Analytics
* Advanced Insights

---

## Habit System

Potentio organizes habits into structured life domains:

### Morning Routine

* Wake up before 6:30
* Gym + Bath
* Morning Skincare
* Morning Haircare
* Breakfast

### Work & Meals

* Work
* Lunch
* Dinner

### Evening Routine

* Evening Skincare
* Evening Haircare

### Discipline & Health

* Clean Day
* 7–8 Hours Sleep
* 4L Water
* 5–6 Eggs

### Learning & Growth

* DSA
* Productive Browsing
* Deep Work

---

## Planned Rules

* Only current day can be modified
* Past days become immutable
* Time-sensitive habits have validation windows
* Daily score uses weighted completion
* Individual habit streak tracking
* Automatic day locking
* Missed habits impact score and streaks

---

## Project Structure

```text
src/
├── components/
├── constants/
├── features/
└── types/

app/
├── index.tsx
└── ...
```

---

## Development Philosophy

Potentio is intentionally being built incrementally.

The focus is:

1. Strong foundations
2. Clean architecture
3. Reliable habit tracking
4. Behavioral integrity
5. Long-term maintainability

Features are added in vertical slices to keep the system understandable, testable, and scalable.

---

## Author

Built with discipline by Surendhiran🎯.

A personal project focused on building discipline, consistency, and long-term growth through intentional systems.
