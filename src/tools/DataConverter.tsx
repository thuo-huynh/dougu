import { useEffect, useState } from 'react';
import { csvToObjects, objectsToCsv } from '../lib/csv';
import { Checkbox, Segmented, TextArea, usePersisted } from '../components/ui';

type Fmt = 'JSON' | 'YAML' | 'CSV';
const FMTS = ['JSON', 'YAML', 'CSV'] as const;

let yamlMod: typeof import('yaml') | null = null;
const loadYaml = async () => (yamlMod ??= await import('yaml'));

async function convert(input: string, from: Fmt, to: Fmt, typed: boolean, delim: string): Promise<string> {
  if (!input.trim()) return '';
  let data: unknown;
  if (from === 'JSON') data = JSON.parse(input);
  else if (from === 'YAML') data = (await loadYaml()).parse(input);
  else data = csvToObjects(input, delim, typed);
  if (to === 'JSON') return JSON.stringify(data, null, 2);
  if (to === 'YAML') return (await loadYaml()).stringify(data);
  return objectsToCsv(data, delim);
}

export default function DataConverter() {
  const [from, setFrom] = usePersisted<Fmt>('conv:from', 'JSON');
  const [to, setTo] = usePersisted<Fmt>('conv:to', 'YAML');
  const [typed, setTyped] = usePersisted('conv:typed', true);
  const [delim, setDelim] = usePersisted('conv:delim', ',');
  const [input, setInput] = usePersisted('conv:in', '[\n  { "name": "Workbench", "tools": 31, "public": true },\n  { "name": "Side project", "tools": 4, "public": false }\n]');
  const [out, setOut] = useState({ text: '', err: '' });
  useEffect(() => {
    let live = true;
    convert(input, from, to, typed, delim === '\\t' ? '\t' : delim)
      .then((text) => live && setOut({ text, err: '' }))
      .catch((e: Error) => live && setOut({ text: '', err: e.message }));
    return () => { live = false; };
  }, [input, from, to, typed, delim]);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Segmented value={from} options={FMTS} onChange={setFrom} />
        <button className="btn" onClick={() => { setFrom(to); setTo(from); if (out.text) setInput(out.text); }} title="Swap">⇄</button>
        <Segmented value={to} options={FMTS} onChange={setTo} />
        {(from === 'CSV' || to === 'CSV') && (
          <>
            <label className="flex items-center gap-2 text-sm">Delimiter
              <select className="input !w-auto !py-1" value={delim} onChange={(e) => setDelim(e.target.value)}>
                <option value=",">,</option><option value=";">;</option><option value="\t">Tab</option><option value="|">|</option>
              </select>
            </label>
            {from === 'CSV' && <Checkbox label="Detect numbers and booleans" checked={typed} onChange={setTyped} />}
          </>
        )}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <TextArea label={from} value={input} onChange={setInput} rows={18} error={out.err || null} />
        <TextArea label={to} value={out.text} readOnly rows={18} />
      </div>
    </div>
  );
}
