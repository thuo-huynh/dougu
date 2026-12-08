export type EscapeKind = 'JSON' | 'JavaScript' | 'HTML' | 'SQL' | 'Regex' | 'Shell';

const HTML_MAP: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function escapeString(s: string, kind: EscapeKind): string {
  switch (kind) {
    case 'JSON': return JSON.stringify(s).slice(1, -1);
    case 'JavaScript': return s.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '\\"').replace(/`/g, '\\`').replace(/\n/g, '\\n').replace(/\r/g, '\\r').replace(/\t/g, '\\t').replace(/\$\{/g, '\\${');
    case 'HTML': return s.replace(/[&<>"']/g, (c) => HTML_MAP[c]);
    case 'SQL': return s.replace(/'/g, "''");
    case 'Regex': return s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
    case 'Shell': return `'${s.replace(/'/g, `'\\''`)}'`;
  }
}

export function unescapeString(s: string, kind: EscapeKind): string {
  switch (kind) {
    case 'JSON': return JSON.parse(`"${s.replace(/(^|[^\\])"/g, '$1\\"')}"`);
    case 'JavaScript':
      return s.replace(/\\(u\{[0-9a-fA-F]+\}|u[0-9a-fA-F]{4}|x[0-9a-fA-F]{2}|.)/gs, (_, e: string) => {
        if (e[0] === 'u') return String.fromCodePoint(parseInt(e.replace(/[u{}]/g, ''), 16));
        if (e[0] === 'x') return String.fromCharCode(parseInt(e.slice(1), 16));
        return ({ n: '\n', r: '\r', t: '\t', b: '\b', f: '\f', v: '\v', 0: '\0' } as Record<string, string>)[e] ?? e;
      });
    case 'HTML': {
      const ta = document.createElement('textarea');
      ta.innerHTML = s;
      return ta.value;
    }
    case 'SQL': return s.replace(/''/g, "'");
    case 'Regex': return s.replace(/\\(.)/g, '$1');
    case 'Shell': {
      const m = s.match(/^'(.*)'$/s);
      return m ? m[1].replace(/'\\''/g, "'") : s.replace(/\\(.)/g, '$1');
    }
  }
}
