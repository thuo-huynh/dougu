import { useMemo } from 'react';
import { base64Decode, base64Encode } from '../lib/encoding';
import { Checkbox, Segmented, TextArea, usePersisted } from '../components/ui';

export default function Base64() {
  const [mode, setMode] = usePersisted<'Encode' | 'Decode'>('b64:mode', 'Encode');
  const [urlSafe, setUrlSafe] = usePersisted('b64:url', false);
  const [input, setInput] = usePersisted('b64:in', 'Hello, Workbench!');
  const res = useMemo(() => {
    try {
      return { out: mode === 'Encode' ? base64Encode(input, urlSafe) : base64Decode(input), err: null };
    } catch {
      return { out: '', err: 'Not valid Base64, or it does not decode to UTF-8 text.' };
    }
  }, [mode, input, urlSafe]);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <Segmented value={mode} options={['Encode', 'Decode'] as const} onChange={setMode} />
        {mode === 'Encode' && <Checkbox label="URL-safe (no padding)" checked={urlSafe} onChange={setUrlSafe} />}
        <button className="btn" onClick={() => { setInput(res.out); setMode(mode === 'Encode' ? 'Decode' : 'Encode'); }} disabled={!res.out}>
          ⇄ Swap
        </button>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <TextArea label={mode === 'Encode' ? 'Text' : 'Base64'} value={input} onChange={setInput} error={res.err} />
        <TextArea label={mode === 'Encode' ? 'Base64' : 'Text'} value={res.out} readOnly />
      </div>
    </div>
  );
}
