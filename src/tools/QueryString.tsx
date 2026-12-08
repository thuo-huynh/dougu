import { useMemo } from 'react';
import { CopyButton, Panel, usePersisted } from '../components/ui';

type Row = [string, string];

export default function QueryString() {
  const [url, setUrl] = usePersisted('qs:url', 'https://shop.example.com/search?q=b%C3%A0n+ph%C3%ADm&sort=price&page=2&tag=new&tag=sale#results');
  const parsed = useMemo(() => {
    const s = url.trim();
    if (!s) return null;
    try {
      return new URL(s.startsWith('?') || !/^[a-z][\w+.-]*:/i.test(s) ? `https://x.invalid/${s.startsWith('?') ? s : '?' + s}` : s);
    } catch {
      return null;
    }
  }, [url]);
  const bare = parsed?.host === 'x.invalid';
  const rows: Row[] = parsed ? [...parsed.searchParams] : [];

  const rebuild = (next: Row[]) => {
    if (!parsed) return;
    const u = new URL(parsed.href);
    u.search = new URLSearchParams(next).toString();
    setUrl(bare ? u.search : u.href);
  };
  const update = (i: number, k: 0 | 1, v: string) => rebuild(rows.map((r, j) => (j === i ? ((k === 0 ? [v, r[1]] : [r[0], v]) as Row) : r)));
  const asObject = Object.fromEntries(Object.entries(rows.reduce<Record<string, string[]>>((o, [k, v]) => ((o[k] ??= []).push(v), o), {})).map(([k, v]) => [k, v.length > 1 ? v : v[0]]));

  return (
    <div className="space-y-4">
      <div>
        <label className="label" htmlFor="qs">URL or query string</label>
        <textarea id="qs" rows={3} className={`input resize-y ${url && !parsed ? '!border-red-500' : ''}`} value={url} onChange={(e) => setUrl(e.target.value)} spellCheck={false} />
      </div>
      {parsed && (
        <>
          {!bare && (
            <Panel className="grid gap-x-6 gap-y-1 font-mono text-sm sm:grid-cols-[auto_1fr]">
              {([['protocol', parsed.protocol], ['host', parsed.hostname], ['port', parsed.port || '(default)'], ['path', decodeURIComponent(parsed.pathname)], ['hash', parsed.hash || '—'], ['origin', parsed.origin]] as const).map(([k, v]) => (
                <div key={k} className="contents"><span className="text-muted">{k}</span><span className="break-all">{v}</span></div>
              ))}
            </Panel>
          )}
          <Panel>
            <div className="mb-2 flex items-center justify-between">
              <p className="label !mb-0">Parameters · {rows.length}</p>
              <div className="flex gap-2">
                <CopyButton value={JSON.stringify(asObject, null, 2)} label="Copy as JSON" />
                <button className="btn !px-2 !py-1 text-xs" onClick={() => rebuild([...rows, ['key', 'value']])}>+ Add</button>
              </div>
            </div>
            <div className="space-y-2">
              {rows.map(([k, v], i) => (
                <div key={i} className="flex gap-2">
                  <input className="input !w-1/3" value={k} onChange={(e) => update(i, 0, e.target.value)} aria-label="Key" />
                  <input className="input flex-1" value={v} onChange={(e) => update(i, 1, e.target.value)} aria-label="Value" />
                  <button className="btn !px-2.5" onClick={() => rebuild(rows.filter((_, j) => j !== i))} aria-label="Remove">✕</button>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-muted">Values are shown decoded. Editing a row rebuilds the URL above.</p>
          </Panel>
        </>
      )}
    </div>
  );
}
