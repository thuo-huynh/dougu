export function splitWords(input: string): string[] {
  return input
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .split(/[^A-Za-z0-9À-ɏḀ-ỿ]+/)
    .filter(Boolean);
}

const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();

export const caseConverters: Record<string, (s: string) => string> = {
  camelCase: (s) => splitWords(s).map((w, i) => (i ? cap(w) : w.toLowerCase())).join(''),
  PascalCase: (s) => splitWords(s).map(cap).join(''),
  snake_case: (s) => splitWords(s).map((w) => w.toLowerCase()).join('_'),
  CONSTANT_CASE: (s) => splitWords(s).map((w) => w.toUpperCase()).join('_'),
  'kebab-case': (s) => splitWords(s).map((w) => w.toLowerCase()).join('-'),
  'dot.case': (s) => splitWords(s).map((w) => w.toLowerCase()).join('.'),
  'Title Case': (s) => splitWords(s).map(cap).join(' '),
  'Sentence case': (s) => {
    const w = splitWords(s).map((x) => x.toLowerCase()).join(' ');
    return w.charAt(0).toUpperCase() + w.slice(1);
  },
  lowercase: (s) => s.toLowerCase(),
  UPPERCASE: (s) => s.toUpperCase(),
};

export interface TextStats {
  characters: number;
  charactersNoSpaces: number;
  words: number;
  lines: number;
  sentences: number;
  paragraphs: number;
  bytes: number;
  readingMinutes: number;
}

export function textStats(input: string): TextStats {
  const words = input.trim() ? input.trim().split(/\s+/).length : 0;
  return {
    characters: [...input].length,
    charactersNoSpaces: [...input.replace(/\s/g, '')].length,
    words,
    lines: input ? input.split(/\r?\n/).length : 0,
    sentences: (input.match(/[^.!?\s][^.!?]*(?:[.!?]+|$)/g) ?? []).length,
    paragraphs: input.split(/\n\s*\n/).filter((p) => p.trim()).length,
    bytes: new TextEncoder().encode(input).length,
    readingMinutes: Math.max(words ? 1 : 0, Math.round(words / 230)),
  };
}
