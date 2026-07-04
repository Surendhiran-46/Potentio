import { useSyncExternalStore } from 'react';

let habitsVersion = 0;
let statusesVersion = 0;

const habitsListeners = new Set<() => void>();
const statusesListeners = new Set<() => void>();

function subscribeToHabits(cb: () => void) {
  habitsListeners.add(cb);
  return () => habitsListeners.delete(cb);
}

function subscribeToStatuses(cb: () => void) {
  statusesListeners.add(cb);
  return () => statusesListeners.delete(cb);
}

function getHabitsVersion() {
  return habitsVersion;
}

function getStatusesVersion() {
  return statusesVersion;
}

export function markHabitsChanged() {
  habitsVersion += 1;
  habitsListeners.forEach((cb) => cb());
}

export function markStatusesChanged() {
  statusesVersion += 1;
  statusesListeners.forEach((cb) => cb());
}

export function useReactiveStore() {
  const habitsVer = useSyncExternalStore(subscribeToHabits, getHabitsVersion);
  const statusesVer = useSyncExternalStore(subscribeToStatuses, getStatusesVersion);

  return { habitsVersion: habitsVer, statusesVersion: statusesVer };
}
