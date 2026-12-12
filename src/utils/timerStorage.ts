const STORAGE_KEY = 'frametime:today-focus-v1';

interface StoredTodayFocus {
  date: string;
  count: number;
}

export function getLocalDateKey(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function readStoredFocus(): StoredTodayFocus | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'date' in parsed &&
      'count' in parsed &&
      typeof (parsed as StoredTodayFocus).date === 'string' &&
      typeof (parsed as StoredTodayFocus).count === 'number' &&
      Number.isFinite((parsed as StoredTodayFocus).count) &&
      (parsed as StoredTodayFocus).count >= 0
    ) {
      return {
        date: (parsed as StoredTodayFocus).date,
        count: Math.floor((parsed as StoredTodayFocus).count),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function getTodayFocusCount(now: Date = new Date()): number {
  const todayKey = getLocalDateKey(now);
  const stored = readStoredFocus();
  if (!stored || stored.date !== todayKey) {
    return 0;
  }
  return stored.count;
}

export function incrementTodayFocusCount(now: Date = new Date()): number {
  const todayKey = getLocalDateKey(now);
  const nextCount = getTodayFocusCount(now) + 1;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const payload: StoredTodayFocus = {
        date: todayKey,
        count: nextCount,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    }
  } catch {
    // Ignore storage quota or private browsing errors while keeping UI functional.
  }
  return nextCount;
}
