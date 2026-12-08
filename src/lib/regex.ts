export interface RegexMatch {
  index: number;
  text: string;
  groups: (string | undefined)[];
  named?: Record<string, string | undefined>;
}

export function runRegex(pattern: string, flags: string, input: string, limit = 1000): RegexMatch[] {
  const f = flags.includes('g') ? flags : flags + 'g';
  const re = new RegExp(pattern, f);
  const out: RegexMatch[] = [];
  for (const m of input.matchAll(re)) {
    out.push({ index: m.index ?? 0, text: m[0], groups: m.slice(1), named: m.groups });
    if (out.length >= limit) break;
  }
  return out;
}
