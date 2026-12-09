/**
 * Central Client Locale Store & Event Dispatcher
 * Manages visitor language preference in localStorage and notifies active themes.
 */
import { DEFAULT_LOCALE, isSupportedLocale, LOCALE_STORAGE_KEY } from './config';
import type { Locale } from './types';

let currentLocale: Locale = DEFAULT_LOCALE;

/**
 * Initializes and retrieves the active visitor locale (locked to English).
 */
export function getLocale(): Locale {
  currentLocale = DEFAULT_LOCALE;
  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem(LOCALE_STORAGE_KEY);
    } catch {
      // Ignore storage access errors
    }
  }
  return DEFAULT_LOCALE;
}

/**
 * Normalizes locale attributes to English across the document.
 */
export function setLocale(_locale: Locale, _persist = true): void {
  currentLocale = DEFAULT_LOCALE;

  if (typeof document !== 'undefined') {
    document.documentElement.lang = DEFAULT_LOCALE;
    document.documentElement.dataset.portfolioLocale = DEFAULT_LOCALE;
  }

  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem(LOCALE_STORAGE_KEY);
    } catch {
      // Ignore storage access errors
    }
  }
}

/**
 * Subscribes a listener to locale change events. Returns an unsubscribe function.
 */
export function subscribeLocale(callback: (locale: Locale) => void): () => void {
  if (typeof window === 'undefined') return () => {};

  const handler = (e: Event) => {
    const detail = (e as CustomEvent).detail;
    if (detail?.locale && isSupportedLocale(detail.locale)) {
      callback(detail.locale);
    }
  };

  window.addEventListener('locale:changed', handler);
  return () => window.removeEventListener('locale:changed', handler);
}
