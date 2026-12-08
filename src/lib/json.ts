export type JsonResult = { ok: true; output: string } | { ok: false; error: string };

function sortDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortDeep);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.keys(value as Record<string, unknown>)
        .sort()
        .map((k) => [k, sortDeep((value as Record<string, unknown>)[k])]),
    );
  }
  return value;
}

export function formatJson(input: string, indent: number | 'min' = 2, sortKeys = false): JsonResult {
  if (!input.trim()) return { ok: true, output: '' };
  try {
    let parsed = JSON.parse(input);
    if (sortKeys) parsed = sortDeep(parsed);
    return { ok: true, output: indent === 'min' ? JSON.stringify(parsed) : JSON.stringify(parsed, null, indent) };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}
