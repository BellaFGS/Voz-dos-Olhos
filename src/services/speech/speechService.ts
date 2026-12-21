export interface SpeechOptions {
  rate?: number;
  volume?: number;
  lang?: string;
}

export function speak(text: string, options: SpeechOptions = {}): boolean {
  if (!text.trim() || !('speechSynthesis' in window)) return false;

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = options.lang ?? 'pt-BR';
  utterance.rate = options.rate ?? 1;
  utterance.volume = options.volume ?? 1;
  window.speechSynthesis.speak(utterance);
  return true;
}

export function stopSpeaking(): void {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
}