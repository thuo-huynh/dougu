export interface ParsedTime {
  date: Date;
  unit: 'seconds' | 'milliseconds' | 'date-string';
}

export function parseTimeInput(input: string): ParsedTime | null {
  const s = input.trim();
  if (!s) return null;
  if (/^-?\d+(\.\d+)?$/.test(s)) {
    const n = Number(s);
    // 11+ integer digits is treated as milliseconds (anything after Nov 1973 in ms).
    const isMs = Math.abs(n) >= 1e11;
    return { date: new Date(isMs ? n : n * 1000), unit: isMs ? 'milliseconds' : 'seconds' };
  }
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : { date: d, unit: 'date-string' };
}

export function relativeTime(date: Date, now = Date.now()): string {
  const diff = (date.getTime() - now) / 1000;
  const abs = Math.abs(diff);
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ['year', 31536000],
    ['month', 2592000],
    ['week', 604800],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
    ['second', 1],
  ];
  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  for (const [unit, secs] of units) {
    if (abs >= secs || unit === 'second') return rtf.format(Math.round(diff / secs), unit);
  }
  return '';
}
