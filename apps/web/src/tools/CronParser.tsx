import { useMemo } from 'react';
import { describeCron, nextRuns, parseCron } from '../lib/cron';
import { relativeTime } from '../lib/time';
import { Panel, usePersisted } from '../components/ui';

const PRESETS: [string, string][] = [
  ['*/5 * * * *', 'Every 5 min'], ['0 * * * *', 'Hourly'], ['0 9 * * 1-5', 'Weekdays 9:00'],
  ['0 0 * * *', 'Midnight'], ['0 0 * * 0', 'Weekly'], ['0 0 1 * *', 'Monthly'], ['30 2 1,15 * *', '1st & 15th'],
];
const FIELDS = ['minute', 'hour', 'day (month)', 'month', 'day (week)'];

export default function CronParser() {
  const [expr, setExpr] = usePersisted('cron:in', '*/15 9-17 * * 1-5');
  const [utc, setUtc] = usePersisted('cron:utc', false);
  const res = useMemo(() => {
    try {
      const c = parseCron(expr);
      // To evaluate in UTC, shift "now" into a fake local clock that reads UTC.
      const now = new Date();
      const off = utc ? now.getTimezoneOffset() * 60000 : 0;
      const runs = nextRuns(c, new Date(now.getTime() + off), 8).map((d) => new Date(d.getTime() - off));
      return { c, runs, err: null };
    } catch (e) {
      return { c: null, runs: [], err: (e as Error).message };
    }
  }, [expr, utc]);
  const parts = expr.trim().split(/\s+/);
  return (
    <div className="space-y-4">
      <div>
        <input className={`input !py-3 text-center !text-xl tracking-widest ${res.err ? '!border-red-500' : ''}`} value={expr} onChange={(e) => setExpr(e.target.value)} spellCheck={false} aria-label="Cron expression" />
        {res.err && <p className="mt-1.5 text-sm text-red-500">{res.err}</p>}
        {parts.length === 5 && (
          <div className="mt-2 grid grid-cols-5 gap-2 text-center text-xs text-muted">
            {FIELDS.map((f, i) => <div key={f}><code className="block font-mono text-sm text-ink">{parts[i]}</code>{f}</div>)}
          </div>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {PRESETS.map(([e, l]) => <button key={e} className="btn !py-1 text-xs" onClick={() => setExpr(e)}>{l}</button>)}
      </div>
      {res.c && (
        <>
          <Panel><p className="text-lg font-medium">{describeCron(res.c)}</p></Panel>
          <Panel>
            <div className="mb-2 flex items-center justify-between">
              <p className="label !mb-0">Next runs</p>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={utc} onChange={(e) => setUtc(e.target.checked)} className="accent-[var(--color-accent-strong)]" /> Server runs in UTC</label>
            </div>
            {res.runs.length === 0 && <p className="text-sm text-muted">No run in the next 5 years.</p>}
            <ol className="space-y-1 font-mono text-sm">
              {res.runs.map((d, i) => (
                <li key={i} className="flex justify-between border-b border-line py-1 last:border-0">
                  <span>{d.toLocaleString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                  <span className="text-muted">{relativeTime(d)}</span>
                </li>
              ))}
            </ol>
            <p className="mt-2 text-xs text-muted">Shown in your local time ({Intl.DateTimeFormat().resolvedOptions().timeZone}).</p>
          </Panel>
        </>
      )}
    </div>
  );
}
