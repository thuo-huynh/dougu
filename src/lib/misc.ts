// chmod
export function octalToSymbolic(oct: string): string {
  if (!/^[0-7]{3,4}$/.test(oct)) throw new Error('Use 3 or 4 octal digits, e.g. 755.');
  const d = oct.padStart(4, '0').split('').map(Number);
  const [special, ...perm] = d;
  const s = perm.map((n) => `${n & 4 ? 'r' : '-'}${n & 2 ? 'w' : '-'}${n & 1 ? 'x' : '-'}`);
  const setx = (str: string, on: boolean, ch: string) => (on ? str.slice(0, 2) + (str[2] === 'x' ? ch : ch.toUpperCase()) : str);
  s[0] = setx(s[0], !!(special & 4), 's');
  s[1] = setx(s[1], !!(special & 2), 's');
  s[2] = setx(s[2], !!(special & 1), 't');
  return s.join('');
}

export function symbolicToOctal(sym: string): string {
  const s = sym.trim().replace(/^[-dl]/, (c) => (sym.trim().length === 10 ? '' : c));
  if (!/^[r-][w-][xsS-][r-][w-][xsS-][r-][w-][xtT-]$/.test(s)) throw new Error('Use 9 characters like rwxr-xr-x.');
  let special = 0;
  const digits = [0, 1, 2].map((g) => {
    const t = s.slice(g * 3, g * 3 + 3);
    if (/[sStT]/.test(t[2])) special |= [4, 2, 1][g];
    return (t[0] === 'r' ? 4 : 0) + (t[1] === 'w' ? 2 : 0) + (/[xst]/.test(t[2]) ? 1 : 0);
  });
  return (special ? String(special) : '') + digits.join('');
}

// bytes
export const BYTE_UNITS = [
  ['B', 1], ['KB', 1e3], ['MB', 1e6], ['GB', 1e9], ['TB', 1e12], ['PB', 1e15],
  ['KiB', 1024], ['MiB', 1024 ** 2], ['GiB', 1024 ** 3], ['TiB', 1024 ** 4], ['PiB', 1024 ** 5],
  ['bit', 1 / 8], ['Kbit', 1e3 / 8], ['Mbit', 1e6 / 8], ['Gbit', 1e9 / 8],
] as const;

export function fmtNumber(n: number): string {
  if (n === 0) return '0';
  if (Math.abs(n) >= 1e15 || Math.abs(n) < 1e-6) return n.toExponential(4);
  return Number(n.toPrecision(10)).toLocaleString('en-US', { maximumFractionDigits: 6 });
}

export function humanDuration(sec: number): string {
  if (!Number.isFinite(sec)) return '—';
  if (sec < 1) return `${Math.round(sec * 1000)} ms`;
  const parts: string[] = [];
  for (const [u, s] of [['d', 86400], ['h', 3600], ['m', 60], ['s', 1]] as const) {
    if (sec >= s || u === 's') { const n = Math.floor(sec / s); if (n || u === 's') parts.push(`${n}${u}`); sec -= n * s; }
  }
  return parts.slice(0, 3).join(' ');
}

// number base
export function parseBigInt(input: string, base: number): bigint {
  const s = input.trim().replace(/[_\s]/g, '').toLowerCase();
  if (!s) throw new Error('Empty');
  const neg = s.startsWith('-');
  const body = (neg ? s.slice(1) : s).replace(base === 16 ? /^0x/ : base === 2 ? /^0b/ : base === 8 ? /^0o/ : /^$/, '');
  const digits = '0123456789abcdefghijklmnopqrstuvwxyz'.slice(0, base);
  if (!body || [...body].some((c) => !digits.includes(c))) throw new Error(`Not a valid base-${base} number.`);
  let n = 0n;
  for (const c of body) n = n * BigInt(base) + BigInt(digits.indexOf(c));
  return neg ? -n : n;
}

export function groupDigits(s: string, size: number, sep = ' '): string {
  const neg = s.startsWith('-');
  const b = neg ? s.slice(1) : s;
  const out = b.replace(new RegExp(`\\B(?=(.{${size}})+$)`, 'g'), sep);
  return (neg ? '-' : '') + out;
}

// line tools
export interface LineOps { trim: boolean; removeEmpty: boolean; dedupe: boolean; caseInsensitive: boolean; sort: 'none' | 'asc' | 'desc' | 'natural' | 'length' | 'shuffle'; reverse: boolean }

export function processLines(input: string, o: LineOps): string[] {
  let lines = input.split(/\r?\n/);
  if (o.trim) lines = lines.map((l) => l.trim());
  if (o.removeEmpty) lines = lines.filter((l) => l.trim() !== '');
  if (o.dedupe) {
    const seen = new Set<string>();
    lines = lines.filter((l) => { const k = o.caseInsensitive ? l.toLowerCase() : l; if (seen.has(k)) return false; seen.add(k); return true; });
  }
  const coll = new Intl.Collator(undefined, { numeric: o.sort === 'natural', sensitivity: o.caseInsensitive ? 'base' : 'variant' });
  if (o.sort === 'asc' || o.sort === 'natural') lines.sort(coll.compare);
  else if (o.sort === 'desc') lines.sort((a, b) => coll.compare(b, a));
  else if (o.sort === 'length') lines.sort((a, b) => a.length - b.length || coll.compare(a, b));
  else if (o.sort === 'shuffle') for (let i = lines.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [lines[i], lines[j]] = [lines[j], lines[i]]; }
  if (o.reverse) lines.reverse();
  return lines;
}

export function lineCounts(input: string, caseInsensitive: boolean): [string, number][] {
  const m = new Map<string, number>();
  for (const l of input.split(/\r?\n/)) { if (!l.trim()) continue; const k = caseInsensitive ? l.toLowerCase() : l; m.set(k, (m.get(k) ?? 0) + 1); }
  return [...m].sort((a, b) => b[1] - a[1]);
}
