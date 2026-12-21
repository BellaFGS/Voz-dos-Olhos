export type Screen = 'home' | 'write' | 'phrases' | 'settings' | 'eye-tracking';

export interface Phrase {
  id: string;
  label: string;
  message: string;
  category: string;
}

export interface AppSettings {
  personName: string;
  birthDate: string;
  dwellTimeMs: number;
  speechRate: number;
  speechVolume: number;
  fontScale: 'large' | 'extra-large';
  phrases: Phrase[];
}

export const DEFAULT_SETTINGS: AppSettings = {
  personName: '',
  birthDate: '',
  dwellTimeMs: 1200,
  speechRate: 1,
  speechVolume: 1,
  fontScale: 'large',
  phrases: [
    { id: 'water', label: 'Quero água', message: 'Quero água, por favor.', category: 'Necessidades' },
    { id: 'pain', label: 'Estou com dor', message: 'Estou com dor.', category: 'Conforto' },
    { id: 'position', label: 'Quero mudar de posição', message: 'Quero mudar de posição.', category: 'Conforto' },
    { id: 'sleep', label: 'Quero dormir', message: 'Quero dormir.', category: 'Necessidades' },
    { id: 'talk', label: 'Quero conversar', message: 'Quero conversar.', category: 'Conversa' },
    { id: 'love', label: 'Eu te amo', message: 'Eu te amo.', category: 'Família' }
  ],
};