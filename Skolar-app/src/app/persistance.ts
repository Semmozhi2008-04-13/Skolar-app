
const STORAGE_KEY = "skolar-app-state";

export function loadPersistedState<T>(fallback: T): T {
  try {
    const savedState = localStorage.getItem(STORAGE_KEY);

    if (!savedState) {
      return fallback;
    }

    return JSON.parse(savedState) as T;
  } catch (error) {
    console.error("Failed to load Skolar data:", error);
    return fallback;
  }
}

export function savePersistedState(state: unknown): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error("Failed to save Skolar data:", error);
  }
}

export function clearPersistedState(): void {
  localStorage.removeItem(STORAGE_KEY);
}
