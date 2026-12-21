import { useState } from 'react';
import type { Screen } from './types';
import { useSettings } from './hooks/useSettings';
import { HomeScreen } from './features/home/HomeScreen';
import { WriteScreen } from './features/write/WriteScreen';
import { PhrasesScreen } from './features/phrases/PhrasesScreen';
import { SettingsScreen } from './features/settings/SettingsScreen';

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const { settings, setSettings } = useSettings();

  if (screen === 'write') return <WriteScreen settings={settings} onBack={() => setScreen('home')} />;
  if (screen === 'phrases') return <PhrasesScreen settings={settings} onBack={() => setScreen('home')} />;
  if (screen === 'settings') return <SettingsScreen settings={settings} onChange={setSettings} onBack={() => setScreen('home')} />;

  return (
    <HomeScreen
      onWrite={() => setScreen('write')}
      onPhrases={() => setScreen('phrases')}
      onSettings={() => setScreen('settings')}
    />
  );
}