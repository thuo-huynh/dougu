import { lazy, type ComponentType, type LazyExoticComponent } from 'react';

export type Category = 'Format' | 'Encode' | 'Generate' | 'Text' | 'Web' | 'System' | 'Numbers';

export interface Tool {
  id: string;
  name: string;
  description: string;
  category: Category;
  icon: string;
  keywords: string[];
  component: LazyExoticComponent<ComponentType>;
}

export const CATEGORIES: Category[] = ['Format', 'Encode', 'Generate', 'Text', 'Web', 'System', 'Numbers'];

export const TOOLS: Tool[] = [
  { id: 'json', name: 'JSON Formatter', description: 'Pretty-print, minify, validate and sort JSON.', category: 'Format', icon: '{ }', keywords: ['json', 'pretty', 'minify', 'validate'], component: lazy(() => import('./JsonFormatter')) },
  { id: 'base64', name: 'Base64', description: 'Encode and decode Base64, including URL-safe.', category: 'Encode', icon: 'b64', keywords: ['base64', 'encode', 'decode', 'atob'], component: lazy(() => import('./Base64')) },
  { id: 'url', name: 'URL Encoder', description: 'Percent-encode text and break a URL into parts.', category: 'Encode', icon: '%', keywords: ['url', 'uri', 'percent', 'query'], component: lazy(() => import('./UrlEncoder')) },
  { id: 'jwt', name: 'JWT Decoder', description: 'Read the header, claims and expiry of a token.', category: 'Encode', icon: 'jwt', keywords: ['jwt', 'token', 'auth', 'bearer'], component: lazy(() => import('./JwtDecoder')) },
  { id: 'hash', name: 'Hash Generator', description: 'MD5, SHA-1/2/3, BLAKE3, CRC32 and HMAC for text or huge files.', category: 'Encode', icon: '#', keywords: ['hash', 'sha', 'md5', 'sha3', 'blake3', 'crc32', 'hmac', 'digest', 'checksum'], component: lazy(() => import('./HashGenerator')) },
  { id: 'uuid', name: 'UUID Generator', description: 'Random v4 or time-ordered v7 UUIDs in bulk.', category: 'Generate', icon: 'id', keywords: ['uuid', 'guid', 'id', 'v4', 'v7'], component: lazy(() => import('./UuidGenerator')) },
  { id: 'password', name: 'Password Generator', description: 'Strong random passwords with an entropy meter.', category: 'Generate', icon: '***', keywords: ['password', 'random', 'secret'], component: lazy(() => import('./PasswordGenerator')) },
  { id: 'qr', name: 'QR Code', description: 'QR codes for text, links and Wi-Fi, as PNG or SVG.', category: 'Generate', icon: '▦', keywords: ['qr', 'barcode', 'wifi'], component: lazy(() => import('./QrGenerator')) },
  { id: 'timestamp', name: 'Timestamp Converter', description: 'Unix time to dates and back, in any zone.', category: 'Web', icon: '⏱', keywords: ['unix', 'epoch', 'date', 'time'], component: lazy(() => import('./TimestampConverter')) },
  { id: 'color', name: 'Color Converter', description: 'HEX, RGB and HSL with contrast checks.', category: 'Web', icon: '◐', keywords: ['color', 'hex', 'rgb', 'hsl', 'contrast'], component: lazy(() => import('./ColorConverter')) },
  { id: 'regex', name: 'Regex Tester', description: 'Live matches, highlights and capture groups.', category: 'Text', icon: '.*', keywords: ['regex', 'regexp', 'pattern', 'match'], component: lazy(() => import('./RegexTester')) },
  { id: 'diff', name: 'Text Diff', description: 'Compare two texts line by line or word by word.', category: 'Text', icon: '±', keywords: ['diff', 'compare', 'changes'], component: lazy(() => import('./TextDiff')) },
  { id: 'case', name: 'Case Converter', description: 'camelCase, snake_case, kebab-case and more.', category: 'Text', icon: 'Aa', keywords: ['case', 'camel', 'snake', 'kebab', 'pascal'], component: lazy(() => import('./CaseConverter')) },
  { id: 'words', name: 'Word Counter', description: 'Words, characters, lines and reading time.', category: 'Text', icon: '¶', keywords: ['count', 'words', 'characters', 'length'], component: lazy(() => import('./WordCounter')) },
  { id: 'convert', name: 'JSON ↔ YAML ↔ CSV', description: 'Convert data between JSON, YAML and CSV.', category: 'Format', icon: '⇄', keywords: ['yaml', 'csv', 'convert', 'json', 'yml'], component: lazy(() => import('./DataConverter')) },
  { id: 'json-to-ts', name: 'JSON → TypeScript', description: 'Turn a JSON sample into TypeScript types.', category: 'Format', icon: 'TS', keywords: ['typescript', 'interface', 'type', 'json', 'ts'], component: lazy(() => import('./JsonToTs')) },
  { id: 'sql', name: 'SQL Formatter', description: 'Format SQL for Postgres, MySQL, SQLite and more.', category: 'Format', icon: 'SQL', keywords: ['sql', 'format', 'query', 'postgres', 'mysql'], component: lazy(() => import('./SqlFormatter')) },
  { id: 'markdown', name: 'Markdown Preview', description: 'Live GitHub-style Markdown preview and HTML.', category: 'Format', icon: 'M↓', keywords: ['markdown', 'md', 'preview', 'html', 'readme'], component: lazy(() => import('./MarkdownPreview')) },
  { id: 'escape', name: 'String Escape', description: 'Escape and unescape for JSON, JS, HTML, SQL, regex, shell.', category: 'Encode', icon: '\\n', keywords: ['escape', 'unescape', 'html', 'entities', 'quote'], component: lazy(() => import('./StringEscape')) },
  { id: 'image-base64', name: 'Image → Base64', description: 'Image to data URI, with resize and compression.', category: 'Encode', icon: '🖼', keywords: ['image', 'base64', 'data uri', 'compress', 'webp'], component: lazy(() => import('./ImageBase64')) },
  { id: 'fake', name: 'Lorem & Fake Data', description: 'Placeholder text and fake records for testing.', category: 'Generate', icon: 'Li', keywords: ['lorem', 'ipsum', 'fake', 'mock', 'data', 'dummy'], component: lazy(() => import('./FakeData')) },
  { id: 'lines', name: 'Line Tools', description: 'Sort, dedupe, reverse, trim and count lines.', category: 'Text', icon: '≡', keywords: ['sort', 'dedupe', 'unique', 'lines', 'reverse', 'trim'], component: lazy(() => import('./LineTools')) },
  { id: 'query', name: 'Query String Editor', description: 'Split a URL into parameters, edit them, rebuild it.', category: 'Web', icon: '?&', keywords: ['query', 'url', 'params', 'search'], component: lazy(() => import('./QueryString')) },
  { id: 'curl', name: 'cURL → Code', description: 'Convert a curl command to fetch or axios.', category: 'Web', icon: '>_', keywords: ['curl', 'fetch', 'axios', 'http', 'request'], component: lazy(() => import('./CurlConverter')) },
  { id: 'user-agent', name: 'User-Agent Parser', description: 'Browser, OS and device from a UA string.', category: 'Web', icon: 'UA', keywords: ['user agent', 'ua', 'browser', 'os'], component: lazy(() => import('./UserAgent')) },
  { id: 'http-status', name: 'HTTP Status Codes', description: 'Searchable reference of HTTP status codes.', category: 'Web', icon: '404', keywords: ['http', 'status', 'code', 'error'], component: lazy(() => import('./HttpStatus')) },
  { id: 'cron', name: 'Cron Parser', description: 'Cron in plain words, with the next run times.', category: 'System', icon: '⟳', keywords: ['cron', 'crontab', 'schedule', 'job'], component: lazy(() => import('./CronParser')) },
  { id: 'cidr', name: 'CIDR Calculator', description: 'Subnet range, mask and host count for IPv4.', category: 'System', icon: '/24', keywords: ['cidr', 'subnet', 'ip', 'mask', 'network'], component: lazy(() => import('./CidrCalculator')) },
  { id: 'chmod', name: 'chmod Calculator', description: 'Unix permissions: 755 ↔ rwxr-xr-x.', category: 'System', icon: 'rwx', keywords: ['chmod', 'permission', 'unix', 'linux'], component: lazy(() => import('./ChmodCalculator')) },
  { id: 'base', name: 'Number Base Converter', description: 'Decimal, hex, binary, octal and bitwise ops.', category: 'Numbers', icon: '0x', keywords: ['hex', 'binary', 'octal', 'decimal', 'base', 'bitwise'], component: lazy(() => import('./BaseConverter')) },
  { id: 'bytes', name: 'Byte Converter', description: 'KB, MiB, GB, bits and download time.', category: 'Numbers', icon: 'KB', keywords: ['bytes', 'kb', 'mb', 'gb', 'mib', 'size', 'bandwidth'], component: lazy(() => import('./ByteConverter')) },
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
