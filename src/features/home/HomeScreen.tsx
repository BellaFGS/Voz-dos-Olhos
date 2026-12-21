import { Camera, Keyboard, MessageCircle, Settings } from 'lucide-react';
import { AppButton } from '../../components/AppButton';

interface Props {
  onWrite: () => void;
  onPhrases: () => void;
  onSettings: () => void;
  onEyeTracking: () => void;
}

export function HomeScreen({ onWrite, onPhrases, onSettings, onEyeTracking }: Props) {
  return (
    <main className="home-screen">
      <div className="brand-mark" aria-hidden="true">V</div>
      <h1>Voz dos Olhos</h1>
      <p className="screen-subtitle">Como podemos conversar?</p>
      <div className="home-actions">
        <AppButton onClick={onWrite} className="home-action"><Keyboard /><span>Escrever</span></AppButton>
        <AppButton onClick={onPhrases} variant="secondary" className="home-action"><MessageCircle /><span>Palavras-chave</span></AppButton>
      </div>
      <button className="settings-link eye-test-link" onClick={onEyeTracking}><Camera size={22} /> Testar detecção ocular</button>
      <button className="settings-link" onClick={onSettings}><Settings size={22} /> Configurações</button>
    </main>
  );
}