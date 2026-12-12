const RANGES: [number, number][] = [[0, 59], [0, 23], [1, 31], [1, 12], [0, 6]];
const NAMES = ['minute', 'hour', 'day of month', 'month', 'day of week'];
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const MONTH_FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAY_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MACROS: Record<string, string> = { '@yearly': '0 0 1 1 *', '@annually': '0 0 1 1 *', '@monthly': '0 0 1 * *', '@weekly': '0 0 * * 0', '@daily': '0 0 * * *', '@midnight': '0 0 * * *', '@hourly': '0 * * * *' };

export interface Cron { fields: Set<number>[]; raw: string[]; domStar: boolean; dowStar: boolean }

function parseField(f: string, idx: number): Set<number> {
  const [lo, hi] = RANGES[idx];
  const names = idx === 3 ? MONTHS : idx === 4 ? DAYS : null;
  const num = (s: string) => {
    const n = names && names.indexOf(s.toLowerCase()) >= 0 ? names.indexOf(s.toLowerCase()) + (idx === 3 ? 1 : 0) : Number(s);
    if (!Number.isInteger(n)) throw new Error(`"${s}" is not valid in the ${NAMES[idx]} field.`);
    const v = idx === 4 && n === 7 ? 0 : n;
    if (v < lo || v > hi) throw new Error(`${s} is out of range for ${NAMES[idx]} (${lo}–${hi}).`);
    return v;
  };
  const out = new Set<number>();
  for (const part of f.split(',')) {
    const [range, stepS] = part.split('/');
    const step = stepS === undefined ? 1 : Number(stepS);
    if (!Number.isInteger(step) || step < 1) throw new Error(`Bad step "${stepS}" in ${NAMES[idx]}.`);
    let a: number, b: number;
    if (range === '*') { a = lo; b = hi; }
    else if (range.includes('-')) { const [x, y] = range.split('-'); a = num(x); b = num(y); if (idx === 4 && y === '7') b = 7; }
    else { a = num(range); b = stepS ? hi : a; }
    if (a > b) throw new Error(`Range ${range} runs backwards in ${NAMES[idx]}.`);
    for (let v = a; v <= b; v += step) out.add(idx === 4 ? v % 7 : v);
  }
  return out;
}

export function parseCron(expr: string): Cron {
  const e = MACROS[expr.trim().toLowerCase()] ?? expr.trim();
  const raw = e.split(/\s+/);
  if (raw.length !== 5) throw new Error(`Expected 5 fields (minute hour day month weekday), got ${raw.length}.`);
  return { fields: raw.map(parseField), raw, domStar: raw[2] === '*', dowStar: raw[4] === '*' };
}

export function nextRuns(c: Cron, from: Date, count = 5): Date[] {
  const [mi, hr, dom, mon, dow] = c.fields;
  const out: Date[] = [];
  const d = new Date(from);
  d.setSeconds(0, 0);
  d.setMinutes(d.getMinutes() + 1);
  const limit = 366 * 24 * 60 * 5;
  for (let i = 0; i < limit && out.length < count; i++) {
    if (!mon.has(d.getMonth() + 1)) { d.setMonth(d.getMonth() + 1, 1); d.setHours(0, 0); continue; }
    const domOk = dom.has(d.getDate());
    const dowOk = dow.has(d.getDay());
    // Standard cron: if both day fields are restricted, either may match.
    const dayOk = c.domStar || c.dowStar ? domOk && dowOk : domOk || dowOk;
    if (!dayOk) { d.setDate(d.getDate() + 1); d.setHours(0, 0); continue; }
    if (!hr.has(d.getHours())) { d.setHours(d.getHours() + 1, 0); continue; }
    if (!mi.has(d.getMinutes())) { d.setMinutes(d.getMinutes() + 1); continue; }
    out.push(new Date(d));
    d.setMinutes(d.getMinutes() + 1);
  }
  return out;
}

function list(vals: number[], fmt: (n: number) => string) {
  const s = vals.map(fmt);
  return s.length <= 2 ? s.join(' and ') : `${s.slice(0, -1).join(', ')} and ${s.at(-1)}`;
}

export function describeCron(c: Cron): string {
  const [m, h, dom, mon, dow] = c.raw;
  const v = (i: number) => [...c.fields[i]].sort((a, b) => a - b);
  const pad = (n: number) => String(n).padStart(2, '0');
  let time: string;
  if (m === '*' && h === '*') time = 'Every minute';
  else if (/^\*\/\d+$/.test(m) && h === '*') time = `Every ${m.slice(2)} minutes`;
  else if (h === '*') time = `At minute ${list(v(0), String)} of every hour`;
  else if (m === '*') time = `Every minute during hour ${list(v(1), String)}`;
  else if (/^\*\/\d+$/.test(h) && v(0).length === 1) time = `At minute ${v(0)[0]} every ${h.slice(2)} hours`;
  else if (v(0).length * v(1).length <= 6) time = `At ${list(v(1).flatMap((hh) => v(0).map((mm) => hh * 60 + mm)), (x) => `${pad(Math.floor(x / 60))}:${pad(x % 60)}`)}`;
  else time = `At minute ${list(v(0), String)} past hour ${list(v(1), String)}`;
  const parts = [time];
  if (dom !== '*') parts.push(`on day ${list(v(2), String)} of the month`);
  if (dow !== '*') parts.push(`${dom !== '*' ? 'or ' : ''}on ${list(v(4), (d) => DAY_FULL[d])}`);
  if (mon !== '*') parts.push(`in ${list(v(3), (x) => MONTH_FULL[x - 1])}`);
  return parts.join(' ') + '.';
}
