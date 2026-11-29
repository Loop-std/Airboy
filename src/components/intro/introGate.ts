const STORAGE_KEY = "airboy-intro";

let complete = false;
let mediaReady = false;
const completeListeners = new Set<() => void>();
const mediaListeners = new Set<() => void>();

function cookieSeen() {
  return document.cookie.split("; ").includes(`${STORAGE_KEY}=1`);
}

export function introAlreadySeen() {
  if (typeof window === "undefined") return false;
  if (cookieSeen()) return true;
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function markIntroComplete() {
  if (complete) return;
  complete = true;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, "1");
  } catch {
    // Private browsing can reject storage. The cookie still records the visit.
  }
  document.cookie = `${STORAGE_KEY}=1; Path=/; SameSite=Lax`;
  completeListeners.forEach((listener) => listener());
}

export function subscribeIntroComplete(listener: () => void) {
  if (complete || introAlreadySeen()) {
    complete = true;
    listener();
  }
  completeListeners.add(listener);
  return () => {
    completeListeners.delete(listener);
  };
}

export function markHeroMediaReady() {
  if (mediaReady) return;
  mediaReady = true;
  mediaListeners.forEach((listener) => listener());
}

export function subscribeHeroMediaReady(listener: () => void) {
  if (mediaReady) listener();
  mediaListeners.add(listener);
  return () => {
    mediaListeners.delete(listener);
  };
}
