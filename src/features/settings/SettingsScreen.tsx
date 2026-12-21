import { useState } from 'react';
import { Header } from '../../components/Header';
import type { AppSettings, Phrase } from '../../types';
import { AppButton } from '../../components/AppButton';

interface Props {
  settings: AppSettings;
  onChange: (settings: AppSettings) => void;
  onBack: () => void;
}

export function SettingsScreen({ settings, onChange, onBack }: Props) {
  const [label, setLabel] = useState('');
  const [message, setMessage] = useState('');
  const [category, setCategory] = useState('Necessidades');

  const addPhrase = () => {
    if (!label.trim() || !message.trim()) return;
    const phrase: Phrase = { id: crypto.randomUUID(), label: label.trim(), message: message.trim(), category };
    onChange({ ...settings, phrases: [...settings.phrases, phrase] });
    setLabel('');
    setMessage('');
  };

  const removePhrase = (id: string) => onChange({ ...settings, phrases: settings.phrases.filter((phrase) => phrase.id !== id) });

  return (
    <main className="app-screen settings-screen">
      <Header title="Configurações" onBack={onBack} />
      <p className="helper-text">Área destinada ao cuidador ou responsável.</p>
      <section className="settings-section">
        <h2>Dados da pessoa</h2>
        <label>Nome<input value={settings.personName} onChange={(event) => onChange({ ...settings, personName: event.target.value })} placeholder="Nome da pessoa" /></label>
        <label>Data de nascimento<input type="date" value={settings.birthDate} onChange={(event) => onChange({ ...settings, birthDate: event.target.value })} /></label>
      </section>
      <section className="settings-section">
        <h2>Preferências de comunicação</h2>
        <label>Tempo para selecionar: {settings.dwellTimeMs} ms
          <input type="range" min="600" max="2500" step="100" value={settings.dwellTimeMs} onChange={(event) => onChange({ ...settings, dwellTimeMs: Number(event.target.value) })} />
        </label>
        <label>Velocidade da voz: {settings.speechRate.toFixed(1)}
          <input type="range" min="0.6" max="1.4" step="0.1" value={settings.speechRate} onChange={(event) => onChange({ ...settings, speechRate: Number(event.target.value) })} />
        </label>
        <label>Volume: {Math.round(settings.speechVolume * 100)}%
          <input type="range" min="0.2" max="1" step="0.1" value={settings.speechVolume} onChange={(event) => onChange({ ...settings, speechVolume: Number(event.target.value) })} />
        </label>
        <label>Tamanho das letras
          <select value={settings.fontScale} onChange={(event) => onChange({ ...settings, fontScale: event.target.value as AppSettings['fontScale'] })}>
            <option value="large">Grande</option>
            <option value="extra-large">Muito grande</option>
          </select>
        </label>
      </section>
      <section className="settings-section">
        <h2>Cadastrar palavra-chave</h2>
        <label>Texto do botão<input value={label} onChange={(event) => setLabel(event.target.value)} placeholder="Ex.: Quero descansar" /></label>
        <label>Mensagem falada<input value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Mensagem que será reproduzida" /></label>
        <label>Categoria
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            {['Necessidades', 'Conforto', 'Conversa', 'Família', 'Cuidados'].map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <AppButton onClick={addPhrase} disabled={!label.trim() || !message.trim()}>Adicionar palavra-chave</AppButton>
        <div className="phrase-admin-list">
          {settings.phrases.map((phrase) => (
            <div className="phrase-admin-item" key={phrase.id}>
              <span><strong>{phrase.label}</strong><small>{phrase.category}</small></span>
              <button onClick={() => removePhrase(phrase.id)} aria-label={`Remover ${phrase.label}`}>Remover</button>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}