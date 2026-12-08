const IDENT = /^[A-Za-z_$][\w$]*$/;
const pascal = (s: string) => s.replace(/(^|[^A-Za-z0-9]+)([A-Za-z0-9])/g, (_, __, c: string) => c.toUpperCase()).replace(/^\d/, '_$&') || 'Item';
const singular = (s: string) => (s.endsWith('ies') ? s.slice(0, -3) + 'y' : s.endsWith('s') && !s.endsWith('ss') ? s.slice(0, -1) : s + 'Item');

export function jsonToTs(input: unknown, rootName = 'Root', useType = false): string {
  const decls: string[] = [];
  const seen = new Map<string, string>();
  const used = new Set<string>();

  const uniqueName = (base: string) => {
    let n = base, i = 2;
    while (used.has(n)) n = `${base}${i++}`;
    used.add(n);
    return n;
  };

  const typeOf = (v: unknown, name: string): string => {
    if (v === null) return 'null';
    if (Array.isArray(v)) {
      if (!v.length) return 'unknown[]';
      const objs = v.filter((x) => x && typeof x === 'object' && !Array.isArray(x)) as Record<string, unknown>[];
      const parts = new Set<string>();
      if (objs.length) parts.add(objType(mergeObjects(objs), singular(name)));
      v.filter((x) => !(x && typeof x === 'object' && !Array.isArray(x))).forEach((x) => parts.add(typeOf(x, singular(name))));
      const t = [...parts].join(' | ');
      return parts.size > 1 ? `(${t})[]` : `${t}[]`;
    }
    if (typeof v === 'object') return objType(v as Record<string, unknown>, name);
    return typeof v;
  };

  // Merge array elements so keys missing from some become optional.
  const mergeObjects = (objs: Record<string, unknown>[]) => {
    const merged: Record<string, unknown> = {};
    const counts: Record<string, number> = {};
    for (const o of objs) for (const [k, val] of Object.entries(o)) { counts[k] = (counts[k] ?? 0) + 1; if (!(k in merged) || merged[k] === null) merged[k] = val; }
    Object.defineProperty(merged, '__optional', { value: new Set(Object.keys(counts).filter((k) => counts[k] < objs.length)), enumerable: false });
    return merged;
  };

  const objType = (o: Record<string, unknown>, name: string): string => {
    const optional: Set<string> = (o as { __optional?: Set<string> }).__optional ?? new Set();
    const fields = Object.entries(o).map(([k, v]) => `  ${IDENT.test(k) ? k : JSON.stringify(k)}${optional.has(k) ? '?' : ''}: ${typeOf(v, pascal(k))};`);
    const body = fields.join('\n');
    const sig = body;
    if (seen.has(sig)) return seen.get(sig)!;
    const n = uniqueName(pascal(name));
    seen.set(sig, n);
    decls.push(useType ? `export type ${n} = {\n${body}\n};` : `export interface ${n} {\n${body}\n}`);
    return n;
  };

  const root = typeOf(input, rootName);
  if (!(input && typeof input === 'object' && !Array.isArray(input))) decls.push(`export type ${pascal(rootName)} = ${root};`);
  return decls.join('\n\n');
}
