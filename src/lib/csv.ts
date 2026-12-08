export function parseCsv(input: string, delimiter = ','): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < input.length; i++) {
    const c = input[i];
    if (quoted) {
      if (c === '"') {
        if (input[i + 1] === '"') { field += '"'; i++; }
        else quoted = false;
      } else field += c;
    } else if (c === '"' && field === '') quoted = true;
    else if (c === delimiter) { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && input[i + 1] === '\n') i++;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += c;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => !(r.length === 1 && r[0] === ''));
}

function coerce(v: string): unknown {
  if (v === '') return '';
  if (v === 'true') return true;
  if (v === 'false') return false;
  if (v === 'null') return null;
  if (/^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?$/.test(v)) return Number(v);
  return v;
}

export function csvToObjects(input: string, delimiter = ',', typed = true): Record<string, unknown>[] {
  const [head, ...rest] = parseCsv(input, delimiter);
  if (!head) return [];
  return rest.map((r) => Object.fromEntries(head.map((h, i) => [h, typed ? coerce(r[i] ?? '') : (r[i] ?? '')])));
}

const cell = (v: unknown, d: string) => {
  const s = v === null || v === undefined ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v);
  return s.includes(d) || /["\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function objectsToCsv(data: unknown, delimiter = ','): string {
  const arr = Array.isArray(data) ? data : [data];
  const rows: Record<string, unknown>[] = arr.map((x) => (x && typeof x === "object" && !Array.isArray(x) ? (x as Record<string, unknown>) : { value: x }));
  const keys = [...new Set(rows.flatMap((r) => Object.keys(r)))];
  return [keys.map((k) => cell(k, delimiter)).join(delimiter), ...rows.map((r) => keys.map((k) => cell(r[k], delimiter)).join(delimiter))].join('\n');
}
