import { useMemo } from 'react';
import { lineCounts, processLines, type LineOps } from '../lib/misc';
import { Checkbox, Panel, Segmented, TextArea, usePersisted } from '../components/ui';

const SORTS = [
  { value: 'none', label: 'Keep order' }, { value: 'asc', label: 'A→Z' }, { value: 'desc', label: 'Z→A' },
  { value: 'natural', label: 'Natural' }, { value: 'length', label: 'Length' }, { value: 'shuffle', label: 'Shuffle' },
] as const;

export default function LineTools() {
  const [input, setInput] = usePersisted('lines:in', 'banana\napple\n  cherry  \napple\n\nitem10\nitem2\nBanana');
  const [o, setO] = usePersisted<LineOps>('lines:opts', { trim: true, removeEmpty: true, dedupe: true, caseInsensitive: false, sort: 'natural', reverse: false });
  const [prefix, setPrefix] = usePersisted('lines:prefix', '');
  const [suffix, setSuffix] = usePersisted('lines:suffix', '');
  const [joinWith, setJoin] = usePersisted('lines:join', '\\n');
  const set = <K extends keyof LineOps>(k: K, v: LineOps[K]) => setO({ ...o, [k]: v });
  const lines = useMemo(() => processLines(input, o), [input, o]);
  const out = useMemo(() => lines.map((l) => prefix + l + suffix).join(joinWith.replace(/\\n/g, '\n').replace(/\\t/g, '\t')), [lines, prefix, suffix, joinWith]);
  const dupes = useMemo(() => lineCounts(input, o.caseInsensitive).filter(([, n]) => n > 1), [input, o.caseInsensitive]);
  const inCount = input ? input.split(/\r?\n/).length : 0;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <Segmented value={o.sort} options={SORTS as unknown as { value: LineOps['sort']; label: string }[]} onChange={(v) => set('sort', v)} />
        <Checkbox label="Reverse" checked={o.reverse} onChange={(v) => set('reverse', v)} />
      </div>
      <div className="flex flex-wrap gap-5">
        <Checkbox label="Trim spaces" checked={o.trim} onChange={(v) => set('trim', v)} />
        <Checkbox label="Remove empty lines" checked={o.removeEmpty} onChange={(v) => set('removeEmpty', v)} />
        <Checkbox label="Remove duplicates" checked={o.dedupe} onChange={(v) => set('dedupe', v)} />
        <Checkbox label="Ignore case" checked={o.caseInsensitive} onChange={(v) => set('caseInsensitive', v)} />
      </div>
      <div className="flex flex-wrap gap-3 text-sm">
        <label className="flex items-center gap-2">Prefix <input className="input !w-28" value={prefix} onChange={(e) => setPrefix(e.target.value)} placeholder="'" /></label>
        <label className="flex items-center gap-2">Suffix <input className="input !w-28" value={suffix} onChange={(e) => setSuffix(e.target.value)} placeholder="'," /></label>
        <label className="flex items-center gap-2">Join with <input className="input !w-28" value={joinWith} onChange={(e) => setJoin(e.target.value)} /></label>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <TextArea label={`Input · ${inCount} lines`} value={input} onChange={setInput} rows={16} />
        <TextArea label={`Output · ${lines.length} lines`} value={out} readOnly rows={16} />
      </div>
      {dupes.length > 0 && (
        <Panel>
          <p className="label">Repeated lines</p>
          <div className="flex flex-wrap gap-2">
            {dupes.slice(0, 50).map(([l, n]) => (
              <span key={l} className="rounded-md border border-line px-2 py-0.5 font-mono text-sm">{l} <span className="text-accent-strong dark:text-accent">×{n}</span></span>
            ))}
          </div>
        </Panel>
      )}
    </div>
  );
}
