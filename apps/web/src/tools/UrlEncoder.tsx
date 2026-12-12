import { useMemo } from 'react';
import { urlDecode, urlEncode } from '../lib/encoding';
import { Checkbox, OutputRow, Panel, Segmented, TextArea, usePersisted } from '../components/ui';

export default function UrlEncoder() {
  const [mode, setMode] = usePersisted<'Encode' | 'Decode'>('url:mode', 'Encode');
  const [component, setComponent] = usePersisted('url:comp', true);
  const [input, setInput] = usePersisted('url:in', 'https://example.com/search?q=xin chào&lang=vi');
  const res = useMemo(() => {
    try {
      return { out: mode === 'Encode' ? urlEncode(input, component) : urlDecode(input), err: null };
    } catch {
      return { out: '', err: 'Malformed percent-encoding.' };
    }
  }, [mode, input, component]);
  const parsed = useMemo(() => {
    try {
      return new URL(mode === 'Decode' ? res.out : input);
    } catch {
      return null;
    }
  }, [mode, input, res.out]);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <Segmented value={mode} options={['Encode', 'Decode'] as const} onChange={setMode} />
        {mode === 'Encode' && <Checkbox label="Encode as component (also escapes / ? & =)" checked={component} onChange={setComponent} />}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <TextArea label="Input" value={input} onChange={setInput} rows={6} error={res.err} />
        <TextArea label="Output" value={res.out} readOnly rows={6} />
      </div>
      {parsed && (
        <Panel>
          <p className="label">URL parts</p>
          <OutputRow label="Protocol" value={parsed.protocol} />
          <OutputRow label="Host" value={parsed.host} />
          <OutputRow label="Path" value={decodeURIComponent(parsed.pathname)} />
          {[...parsed.searchParams].map(([k, v], i) => (
            <OutputRow key={i} label={`?${k}`} value={v} />
          ))}
          {parsed.hash && <OutputRow label="Hash" value={parsed.hash} />}
        </Panel>
      )}
    </div>
  );
}
