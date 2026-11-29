let ready = false;
let skipped = false;
let progress = 0;
const listeners = new Set<() => void>();
const settledListeners = new Set<() => void>();
const progressListeners = new Set<(value: number) => void>();

function emitSettled() {
  settledListeners.forEach((listener) => listener());
}

export function markAircraftReady() {
  if (ready) return;
  ready = true;
  listeners.forEach((listener) => listener());
  emitSettled();
}

export function markAircraftSkipped() {
  if (ready || skipped) return;
  skipped = true;
  emitSettled();
}

export function subscribeAircraftReady(listener: () => void) {
  if (ready) listener();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function subscribeAircraftSettled(listener: () => void) {
  if (ready || skipped) listener();
  settledListeners.add(listener);
  return () => {
    settledListeners.delete(listener);
  };
}

export function setAircraftProgress(value: number) {
  const next = Math.min(Math.max(value, 0), 1);
  if (next === progress) return;
  progress = next;
  progressListeners.forEach((listener) => listener(progress));
}

export function subscribeAircraftProgress(listener: (value: number) => void) {
  listener(progress);
  progressListeners.add(listener);
  return () => {
    progressListeners.delete(listener);
  };
}
