import { lazy, type ComponentType, type LazyExoticComponent } from 'react';

export type Category = 'Format' | 'Encode' | 'Generate' | 'Text' | 'Web';

export interface Tool {
  id: string;
  name: string;
  description: string;
  category: Category;
  icon: string;
  keywords: string[];
  component: LazyExoticComponent<ComponentType>;
}

export const CATEGORIES: Category[] = ['Format', 'Encode', 'Generate', 'Text', 'Web'];

export const TOOLS: Tool[] = [
  { id: 'json', name: 'JSON Formatter', description: 'Pretty-print, minify, validate and sort JSON.', category: 'Format', icon: '{ }', keywords: ['json', 'pretty', 'minify', 'validate'], component: lazy(() => import('./JsonFormatter')) },
  { id: 'base64', name: 'Base64', description: 'Encode and decode Base64, including URL-safe.', category: 'Encode', icon: 'b64', keywords: ['base64', 'encode', 'decode', 'atob'], component: lazy(() => import('./Base64')) },
  { id: 'url', name: 'URL Encoder', description: 'Percent-encode text and break a URL into parts.', category: 'Encode', icon: '%', keywords: ['url', 'uri', 'percent', 'query'], component: lazy(() => import('./UrlEncoder')) },
  { id: 'jwt', name: 'JWT Decoder', description: 'Read the header, claims and expiry of a token.', category: 'Encode', icon: 'jwt', keywords: ['jwt', 'token', 'auth', 'bearer'], component: lazy(() => import('./JwtDecoder')) },
  { id: 'hash', name: 'Hash Generator', description: 'SHA-1, SHA-256, SHA-384 and SHA-512 digests.', category: 'Encode', icon: '#', keywords: ['hash', 'sha', 'digest', 'checksum'], component: lazy(() => import('./HashGenerator')) },
  { id: 'uuid', name: 'UUID Generator', description: 'Random v4 or time-ordered v7 UUIDs in bulk.', category: 'Generate', icon: 'id', keywords: ['uuid', 'guid', 'id', 'v4', 'v7'], component: lazy(() => import('./UuidGenerator')) },
  { id: 'password', name: 'Password Generator', description: 'Strong random passwords with an entropy meter.', category: 'Generate', icon: '***', keywords: ['password', 'random', 'secret'], component: lazy(() => import('./PasswordGenerator')) },
  { id: 'qr', name: 'QR Code', description: 'QR codes for text, links and Wi-Fi, as PNG or SVG.', category: 'Generate', icon: '▦', keywords: ['qr', 'barcode', 'wifi'], component: lazy(() => import('./QrGenerator')) },
  { id: 'timestamp', name: 'Timestamp Converter', description: 'Unix time to dates and back, in any zone.', category: 'Web', icon: '⏱', keywords: ['unix', 'epoch', 'date', 'time'], component: lazy(() => import('./TimestampConverter')) },
  { id: 'color', name: 'Color Converter', description: 'HEX, RGB and HSL with contrast checks.', category: 'Web', icon: '◐', keywords: ['color', 'hex', 'rgb', 'hsl', 'contrast'], component: lazy(() => import('./ColorConverter')) },
  { id: 'regex', name: 'Regex Tester', description: 'Live matches, highlights and capture groups.', category: 'Text', icon: '.*', keywords: ['regex', 'regexp', 'pattern', 'match'], component: lazy(() => import('./RegexTester')) },
  { id: 'diff', name: 'Text Diff', description: 'Compare two texts line by line or word by word.', category: 'Text', icon: '±', keywords: ['diff', 'compare', 'changes'], component: lazy(() => import('./TextDiff')) },
  { id: 'case', name: 'Case Converter', description: 'camelCase, snake_case, kebab-case and more.', category: 'Text', icon: 'Aa', keywords: ['case', 'camel', 'snake', 'kebab', 'pascal'], component: lazy(() => import('./CaseConverter')) },
  { id: 'words', name: 'Word Counter', description: 'Words, characters, lines and reading time.', category: 'Text', icon: '¶', keywords: ['count', 'words', 'characters', 'length'], component: lazy(() => import('./WordCounter')) },
];

export function searchTools(q: string): Tool[] {
  const s = q.trim().toLowerCase();
  if (!s) return TOOLS;
  return TOOLS.map((t) => {
    const name = t.name.toLowerCase();
    const score = name.startsWith(s) ? 3 : name.includes(s) ? 2 : t.keywords.some((k) => k.startsWith(s)) ? 2 : t.description.toLowerCase().includes(s) ? 1 : 0;
    return { t, score };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.t);
}
