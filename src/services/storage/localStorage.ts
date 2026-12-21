import { DEFAULT_SETTINGS } from '../../types';
import type { AppSettings } from '../../types';

const STORAGE_KEY = 'voz-dos-olhos.settings';

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return { ...DEFAULT_SETTINGS, ...parsed, phrases: parsed.phrases ?? DEFAULT_SETTINGS.phrases };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}