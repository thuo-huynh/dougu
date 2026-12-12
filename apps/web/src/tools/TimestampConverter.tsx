import { useEffect, useMemo, useState } from 'react';
import { parseTimeInput, relativeTime } from '../lib/time';
import { OutputRow, Panel, usePersisted } from '../components/ui';

export default function TimestampConverter() {
  const [input, setInput] = usePersisted('ts:in', '');
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const parsed = useMemo(() => parseTimeInput(input), [input]);
  const d = parsed?.date;
  return (
    <div className="space-y-4">
      <Panel className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <span className="label !mb-0">Now</span>
        <code className="font-mono text-lg">{Math.floor(now / 1000)}</code>
        <code className="font-mono text-sm text-muted">{now} ms</code>
        <button className="btn ml-auto" onClick={() => setInput(String(Math.floor(now / 1000)))}>Use now</button>
      </Panel>
      <div>
        <label className="label" htmlFor="ts">Unix timestamp (s or ms) or any date</label>
        <input id="ts" className="input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="1700000000, 1700000000000, 2025-01-31T09:00:00Z…" />
        {input.trim() && !parsed && <p className="mt-1.5 text-sm text-red-500">Could not read that as a time.</p>}
      </div>
      {d && (
        <Panel>
          <p className="mb-2 text-sm text-muted">Read as {parsed.unit}, {relativeTime(d, now)}</p>
          <OutputRow label="Local" value={d.toLocaleString(undefined, { dateStyle: 'full', timeStyle: 'long' })} />
          <OutputRow label="ISO 8601 (UTC)" value={d.toISOString()} />
          <OutputRow label="RFC 2822" value={d.toUTCString()} />
          <OutputRow label="Unix seconds" value={String(Math.floor(d.getTime() / 1000))} />
          <OutputRow label="Unix ms" value={String(d.getTime())} />
          <OutputRow label="Timezone" value={Intl.DateTimeFormat().resolvedOptions().timeZone} />
        </Panel>
      )}
    </div>
  );
}
