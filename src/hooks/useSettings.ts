import { useEffect, useState } from 'react';
import type { AppSettings } from '../types';
import { loadSettings, saveSettings } from '../services/storage/localStorage';

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  return { settings, setSettings };
}