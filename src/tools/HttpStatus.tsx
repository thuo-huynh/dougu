import { useMemo, useState } from 'react';
import { HTTP_STATUSES } from '../lib/http-status';

const GROUPS: [string, string, string][] = [
  ['1', 'Informational', 'text-sky-600 dark:text-sky-400'], ['2', 'Success', 'text-emerald-600 dark:text-emerald-400'],
  ['3', 'Redirection', 'text-violet-600 dark:text-violet-400'], ['4', 'Client error', 'text-amber-600 dark:text-amber-400'],
  ['5', 'Server error', 'text-red-600 dark:text-red-400'],
];

export default function HttpStatus() {
  const [q, setQ] = useState('');
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? HTTP_STATUSES.filter((h) => String(h.code).startsWith(s) || h.name.toLowerCase().includes(s) || h.desc.toLowerCase().includes(s)) : HTTP_STATUSES;
  }, [q]);
  return (
    <div className="space-y-5">
      <input className="input !py-2.5" autoFocus placeholder="Search by code or words, e.g. 4, 429, redirect, auth…" value={q} onChange={(e) => setQ(e.target.value)} />
      {list.length === 0 && <p className="text-muted">Nothing matches.</p>}
      {GROUPS.map(([p, name, color]) => {
        const items = list.filter((h) => String(h.code)[0] === p);
        return items.length > 0 && (
          <section key={p}>
            <h2 className="label">{p}xx · {name}</h2>
            <div className="grid gap-2 md:grid-cols-2">
              {items.map((h) => (
                <div key={h.code} className="flex gap-3 rounded-xl border border-line bg-panel p-3">
                  <span className={`font-mono text-xl font-bold ${color}`}>{h.code}</span>
                  <div className="min-w-0">
                    <div className="font-medium">{h.name}</div>
                    <div className="text-sm text-muted">{h.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
