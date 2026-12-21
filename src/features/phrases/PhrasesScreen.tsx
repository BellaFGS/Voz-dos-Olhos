import { Header } from '../../components/Header';
import type { AppSettings } from '../../types';
import { speak } from '../../services/speech/speechService';

interface Props {
  settings: AppSettings;
  onBack: () => void;
}

export function PhrasesScreen({ settings, onBack }: Props) {
  const categories = [...new Set(settings.phrases.map((phrase) => phrase.category))];
  return (
    <main className={`app-screen font-${settings.fontScale}`}>
      <Header title="Palavras-chave" onBack={onBack} />
      <p className="screen-subtitle">Selecione uma mensagem para falar.</p>
      {categories.map((category) => (
        <section className="phrase-category" key={category}>
          <h2>{category}</h2>
          <div className="phrase-grid">
            {settings.phrases.filter((phrase) => phrase.category === category).map((phrase) => (
              <button className="phrase-card" key={phrase.id} onClick={() => speak(phrase.message, { rate: settings.speechRate, volume: settings.speechVolume })}>
                {phrase.label}
              </button>
            ))}
          </div>
        </section>
      ))}
      {settings.phrases.length === 0 && <p>Nenhuma palavra-chave cadastrada.</p>}
    </main>
  );
}