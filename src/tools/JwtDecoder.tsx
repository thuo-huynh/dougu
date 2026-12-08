import { useMemo } from 'react';
import { decodeJwt } from '../lib/jwt';
import { Panel, TextArea, usePersisted } from '../components/ui';
import { relativeTime } from '../lib/time';

const SAMPLE =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IldvcmtiZW5jaCIsImlhdCI6MTcwMDAwMDAwMCwiZXhwIjoxOTAwMDAwMDAwfQ.signature';

export default function JwtDecoder() {
  const [token, setToken] = usePersisted('jwt:in', SAMPLE);
  const res = useMemo(() => {
    if (!token.trim()) return null;
    try {
      return { ok: true as const, d: decodeJwt(token) };
    } catch (e) {
      return { ok: false as const, err: (e as Error).message };
    }
  }, [token]);
  return (
    <div className="space-y-4">
      <TextArea label="Token" value={token} onChange={setToken} rows={5} placeholder="Paste a JWT…" error={res && !res.ok ? res.err : null} />
      {res?.ok && (
        <>
          {res.d.expiresAt && (
            <div className={`rounded-lg px-3 py-2 text-sm font-medium ${res.d.expired ? 'bg-red-500/10 text-red-600 dark:text-red-400' : 'bg-accent/15 text-accent-strong dark:text-accent'}`}>
              {res.d.expired ? 'Expired' : 'Valid until'} {res.d.expiresAt.toLocaleString()} ({relativeTime(res.d.expiresAt)})
              {res.d.issuedAt && <span className="text-muted"> · issued {res.d.issuedAt.toLocaleString()}</span>}
            </div>
          )}
          <div className="grid gap-4 lg:grid-cols-2">
            <TextArea label="Header" value={JSON.stringify(res.d.header, null, 2)} readOnly rows={8} />
            <TextArea label="Payload" value={JSON.stringify(res.d.payload, null, 2)} readOnly rows={8} />
          </div>
          <Panel>
            <p className="text-sm text-muted">The signature is not verified. Decoding happens entirely in your browser.</p>
          </Panel>
        </>
      )}
    </div>
  );
}
