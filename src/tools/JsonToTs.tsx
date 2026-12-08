import { useMemo } from 'react';
import { jsonToTs } from '../lib/json-to-ts';
import { Segmented, TextArea, usePersisted } from '../components/ui';

export default function JsonToTs() {
  const [input, setInput] = usePersisted('jts:in', '{\n  "id": 42,\n  "name": "Workbench",\n  "owner": { "login": "me", "verified": true },\n  "tags": ["dev", "tools"],\n  "releases": [\n    { "version": "1.0.0", "date": "2026-12-08" },\n    { "version": "1.1.0", "date": "2026-12-20", "notes": "17 new tools" }\n  ]\n}');
  const [root, setRoot] = usePersisted('jts:root', 'Root');
  const [kind, setKind] = usePersisted<'interface' | 'type'>('jts:kind', 'interface');
  const res = useMemo(() => {
    if (!input.trim()) return { out: '', err: null };
    try {
      return { out: jsonToTs(JSON.parse(input), root || 'Root', kind === 'type'), err: null };
    } catch (e) {
      return { out: '', err: (e as Error).message };
    }
  }, [input, root, kind]);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-sm">Root name <input className="input !w-40" value={root} onChange={(e) => setRoot(e.target.value)} /></label>
        <Segmented value={kind} options={['interface', 'type'] as const} onChange={setKind} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <TextArea label="JSON" value={input} onChange={setInput} rows={20} error={res.err} />
        <TextArea label="TypeScript" value={res.out} readOnly rows={20} />
      </div>
      <p className="text-sm text-muted">Keys missing from some array items become optional. Identical shapes are reused.</p>
    </div>
  );
}
