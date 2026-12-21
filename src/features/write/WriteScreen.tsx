import { useMemo, useState } from 'react';
import { Header } from '../../components/Header';
import { AppButton } from '../../components/AppButton';
import { Keyboard } from './Keyboard';
import { speak } from '../../services/speech/speechService';
import type { AppSettings } from '../../types';
import { getWordSuggestions, normalizeText } from '../../utils/text';

interface Props {
  settings: AppSettings;
  onBack: () => void;
}

const dictionary = ['quero', 'água', 'comida', 'dormir', 'conversar', 'ajuda', 'dor', 'banheiro', 'obrigada', 'sim', 'não'];

export function WriteScreen({ settings, onBack }: Props) {
  const [text, setText] = useState('');
  const suggestions = useMemo(() => getWordSuggestions(text, dictionary), [text]);

  const finish = () => {
    const message = normalizeText(text);
    if (!message) return;
    speak(message, { rate: settings.speechRate, volume: settings.speechVolume });
    setText('');
  };

  const applySuggestion = (word: string) => {
    const parts = text.split(/\s+/);
    parts[parts.length - 1] = word;
    setText(`${parts.join(' ')} `);
  };

  return (
    <main className={`app-screen font-${settings.fontScale}`}>
      <Header title="Escrever" onBack={onBack} />
      <section className="composer" aria-live="polite">
        <p className="field-label">Sua mensagem</p>
        <div className="message-preview">{text || 'Sua mensagem aparecerá aqui...'}</div>
      </section>
      <div className="suggestions" aria-label="Sugestões de palavras">
        {suggestions.map((word) => <button key={word} onClick={() => applySuggestion(word)}>{word}</button>)}
      </div>
      <Keyboard
        onCharacter={(character) => setText((current) => current + character)}
        onBackspace={() => setText((current) => current.slice(0, -1))}
        onSpace={() => setText((current) => current + ' ')}
        onFinish={finish}
      />
      <div className="screen-footer">
        <AppButton variant="neutral" onClick={() => setText('')}>Limpar texto</AppButton>
      </div>
    </main>
  );
}