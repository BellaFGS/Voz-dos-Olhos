export function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

export function getWordSuggestions(text: string, dictionary: string[]): string[] {
  const current = text.split(/\s+/).at(-1)?.toLocaleLowerCase('pt-BR') ?? '';
  if (current.length < 2) return [];
  return dictionary
    .filter((word) => word.toLocaleLowerCase('pt-BR').startsWith(current) && word.toLocaleLowerCase('pt-BR') !== current)
    .slice(0, 3);
}