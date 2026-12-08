import { useMemo } from 'react';
import { parseCurl, toAxios, toFetch } from '../lib/curl';
import { Segmented, TextArea, usePersisted } from '../components/ui';

export default function CurlConverter() {
  const [input, setInput] = usePersisted('curl:in', `curl 'https://api.example.com/v1/orders' \\\n  -H 'Authorization: Bearer YOUR_TOKEN' \\\n  -H 'Content-Type: application/json' \\\n  --data-raw '{"productId":42,"quantity":2}'`);
  const [target, setTarget] = usePersisted<'fetch' | 'axios'>('curl:target', 'fetch');
  const res = useMemo(() => {
    if (!input.trim()) return { out: '', err: null, req: null };
    try {
      const req = parseCurl(input);
      return { out: target === 'fetch' ? toFetch(req) : toAxios(req), err: null, req };
    } catch (e) {
      return { out: '', err: (e as Error).message, req: null };
    }
  }, [input, target]);
  return (
    <div className="space-y-4">
      <Segmented value={target} options={['fetch', 'axios'] as const} onChange={setTarget} />
      <div className="grid gap-4 lg:grid-cols-2">
        <TextArea label="cURL command" value={input} onChange={setInput} rows={14} error={res.err} placeholder="Paste a curl command, e.g. from DevTools → Copy as cURL (bash)" />
        <TextArea label={`JavaScript (${target})`} value={res.out} readOnly rows={14} />
      </div>
      {res.req && <p className="text-sm text-muted"><code className="font-mono">{res.req.method}</code> {res.req.url} · {res.req.headers.length} header{res.req.headers.length === 1 ? '' : 's'}{res.req.body ? ' · with body' : ''}</p>}
    </div>
  );
}
