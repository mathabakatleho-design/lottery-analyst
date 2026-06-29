import { useState, useEffect, useCallback } from "react";

/**
 * useLocalStorage(key, initialValue)
 * Drop-in replacement for useState that persists to localStorage.
 * Handles: JSON parse errors, quota exceeded, SSR, and cross-tab sync.
 */
export function useLocalStorage(key, initialValue) {
  const readValue = useCallback(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item !== null ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  const [storedValue, setStoredValue] = useState(readValue);

  const setValue = useCallback((value) => {
    try {
      const next = value instanceof Function ? value(storedValue) : value;
      window.localStorage.setItem(key, JSON.stringify(next));
      setStoredValue(next);
    } catch (e) {
      // QuotaExceededError — state still updates, storage silently fails
      console.warn(`useLocalStorage: could not save "${key}"`, e);
      const next = value instanceof Function ? value(storedValue) : value;
      setStoredValue(next);
    }
  }, [key, storedValue]);

  const removeValue = useCallback(() => {
    try { window.localStorage.removeItem(key); } catch {}
    setStoredValue(initialValue);
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  // Sync across browser tabs
  useEffect(() => {
    const handler = (e) => {
      if (e.key === key) {
        try { setStoredValue(e.newValue ? JSON.parse(e.newValue) : initialValue); }
        catch { setStoredValue(initialValue); }
      }
    };
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  return [storedValue, setValue, removeValue];
}
