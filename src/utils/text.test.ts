import { describe, expect, it } from 'vitest';
import { getWordSuggestions, normalizeText } from './text';

describe('normalizeText', () => {
  it('removes extra spaces', () => {
    expect(normalizeText('  quero   água  ')).toBe('quero água');
  });
});

describe('getWordSuggestions', () => {
  it('returns words matching the current prefix', () => {
    expect(getWordSuggestions('que', ['quero', 'água', 'quente'])).toEqual(['quero', 'quente']);
  });
});