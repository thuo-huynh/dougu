import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ALGORITHMS, CancelledError, hashBytes, hashFile, parseChecksums, pickDiskFiles, type AlgorithmId, type Digests, type DiskFile, type HashJob } from '../core/hash';
import { isDesktop } from '../core/platform';
import { Checkbox, CopyButton, Panel, Segmented, TextArea, usePersisted } from '../components/ui';

type KeyFormat = 'Text' | 'Hex';
interface FileRow { id: number; name: string; size: number; read: number; status: 'hashing' | 'done' | 'error' | 'cancelled'; digests?: Digests; error?: string; job?: HashJob }

const enc = new TextEncoder();
const fmtSize = (n: number) => (n >= 1 << 30 ? `${(n / (1 << 30)).toFixed(2)} GB` : n >= 1 << 20 ? `${(n / (1 << 20)).toFixed(1)} MB` : `${(n / 1024).toFixed(1)} KB`);

function parseKey(key: string, format: KeyFormat): Uint8Array {
  if (format === 'Text') return enc.encode(key);
  const h = key.replace(/\s+/g, '').replace(/^0x/i, '');
  if (!/^([0-9a-f]{2})*$/i.test(h)) throw new Error('The key is not valid hex.');
  return Uint8Array.from(h.match(/../g) ?? [], (b) => parseInt(b, 16));
}

function DigestRows({ digests, order, upper, expected }: { digests: Digests; order: AlgorithmId[]; upper: boolean; expected: Set<string> }) {
  return (
    <>
      {order.filter((a) => digests[a]).map((a) => {
        const hex = digests[a]!;
        const match = expected.has(hex);
        return (
          <div key={a} className="flex items-center gap-3 border-b border-line py-2 last:border-0">
            <span className="w-24 shrink-0 text-xs font-semibold tracking-wide text-muted uppercase">{ALGORITHMS.find((x) => x.id === a)?.label}</span>
            <code className={`min-w-0 flex-1 font-mono text-sm break-all ${match ? 'rounded bg-emerald-500/15 px-1 text-emerald-700 dark:text-emerald-300' : ''}`}>{upper ? hex.toUpperCase() : hex}</code>
            {match && <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">✓ match</span>}
            <CopyButton value={upper ? hex.toUpperCase() : hex} />
          </div>
        );
      })}
    </>
  );
}

export default function HashGenerator() {
  const [mode, setMode] = usePersisted<'Text' | 'Files'>('hash:mode', 'Text');
  const [algos, setAlgos] = usePersisted<AlgorithmId[]>('hash:algos', ['md5', 'sha1', 'sha256', 'sha512', 'blake3']);
  const [input, setInput] = usePersisted('hash:in', 'hello world');
  const [upper, setUpper] = usePersisted('hash:upper', false);
  const [useHmac, setUseHmac] = usePersisted('hash:hmac', false);
  const [key, setKey] = useState('');
  const [keyFmt, setKeyFmt] = usePersisted<KeyFormat>('hash:keyfmt', 'Text');
  const [expected, setExpected] = useState('');
  const [textDigests, setTextDigests] = useState<Digests>({});
  const [error, setError] = useState('');
  const [files, setFiles] = useState<FileRow[]>([]);
  const [drag, setDrag] = useState(false);
  const nextId = useRef(1);

  const active = useMemo(() => {
    const ok = ALGORITHMS.filter((a) => algos.includes(a.id) && (!useHmac || a.hmac)).map((a) => a.id);
    return ok;
  }, [algos, useHmac]);

  const keyBytes = useMemo(() => {
    if (!useHmac) return { bytes: undefined as Uint8Array | undefined, err: '' };
    try { return { bytes: parseKey(key, keyFmt), err: '' }; } catch (e) { return { bytes: undefined, err: (e as Error).message }; }
  }, [useHmac, key, keyFmt]);

  useEffect(() => {
    if (mode !== 'Text') return;
    if (!active.length) { setTextDigests({}); return; }
    if (keyBytes.err) { setError(keyBytes.err); return; }
    let live = true;
    hashBytes(active, enc.encode(input), keyBytes.bytes)
      .then((d) => { if (live) { setTextDigests(d); setError(''); } })
      .catch((e: Error) => live && setError(e.message));
    return () => { live = false; };
  }, [mode, input, active, keyBytes]);

  const expectedSet = useMemo(() => new Set(parseChecksums(expected).map((c) => c.hex)), [expected]);
  const expectedByFile = useMemo(() => new Map(parseChecksums(expected).filter((c) => c.file).map((c) => [c.file!.split(/[\\/]/).pop()!, c.hex])), [expected]);

  const update = (id: number, patch: Partial<FileRow>) => setFiles((fs) => fs.map((f) => (f.id === id ? { ...f, ...patch } : f)));

  const start = useCallback((list: (File | DiskFile)[]) => {
    if (!active.length || keyBytes.err) return;
    for (const f of list) {
      const id = nextId.current++;
      const job = hashFile(f, active, keyBytes.bytes, (read) => update(id, { read }));
      setFiles((fs) => [{ id, name: f.name, size: f.size, read: 0, status: 'hashing', job }, ...fs]);
      job.promise
        .then((digests) => update(id, { status: 'done', digests, read: f.size, job: undefined }))
        .catch((e: Error) => update(id, e instanceof CancelledError ? { status: 'cancelled', job: undefined } : { status: 'error', error: e.message, job: undefined }));
    }
  }, [active, keyBytes]);

  // In the Desktop app, dropped files arrive as paths from Tauri rather than as browser File objects.
  useEffect(() => {
    if (!isDesktop || mode !== 'Files') return;
    let un: (() => void) | undefined;
    (async () => {
      const { getCurrentWebview } = await import('@tauri-apps/api/webview');
      const { invoke } = await import('@tauri-apps/api/core');
      un = await getCurrentWebview().onDragDropEvent(async (e) => {
        if (e.payload.type === 'over' || e.payload.type === 'enter') setDrag(true);
        else if (e.payload.type === 'leave') setDrag(false);
        else if (e.payload.type === 'drop') {
          setDrag(false);
          start(await Promise.all(e.payload.paths.map((p) => invoke<DiskFile>('file_info', { path: p }))));
        }
      });
    })();
    return () => un?.();
  }, [mode, start]);

  const toggle = (a: AlgorithmId, on: boolean) => setAlgos(on ? ALGORITHMS.map((x) => x.id).filter((x) => x === a || algos.includes(x)) : algos.filter((x) => x !== a));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <Segmented value={mode} options={['Text', 'Files'] as const} onChange={setMode} />
        <Checkbox label="Uppercase" checked={upper} onChange={setUpper} />
        <Checkbox label="HMAC" checked={useHmac} onChange={setUseHmac} />
      </div>
      <div className="flex flex-wrap gap-x-5 gap-y-2">
        {ALGORITHMS.map((a) => (
          <span key={a.id} className={useHmac && !a.hmac ? 'opacity-40' : ''} title={useHmac && !a.hmac ? 'No HMAC form for this algorithm' : undefined}>
            <Checkbox label={a.label} checked={algos.includes(a.id)} onChange={(on) => toggle(a.id, on)} />
          </span>
        ))}
      </div>
      {useHmac && (
        <div className="flex flex-wrap items-center gap-3">
          <input className={`input max-w-md flex-1 ${keyBytes.err ? '!border-red-500' : ''}`} placeholder="Secret key" value={key} onChange={(e) => setKey(e.target.value)} type="password" autoComplete="off" />
          <Segmented value={keyFmt} options={['Text', 'Hex'] as const} onChange={setKeyFmt} />
          <span className="text-xs text-muted">The key is not saved.</span>
        </div>
      )}

      {mode === 'Text' ? (
        <>
          <TextArea label="Text (UTF-8)" value={input} onChange={setInput} rows={6} error={error || null} />
          {active.length > 0 && <Panel><DigestRows digests={textDigests} order={active} upper={upper} expected={expectedSet} /></Panel>}
        </>
      ) : (
        <>
          <label
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => { e.preventDefault(); setDrag(false); if (!isDesktop) start([...e.dataTransfer.files]); }}
            onClick={(e) => { if (isDesktop) { e.preventDefault(); pickDiskFiles().then(start); } }}
            className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed p-8 text-center transition ${drag ? 'border-accent bg-accent/10' : 'border-line bg-panel hover:border-accent'}`}
          >
            <span className="font-medium">Drop files here or click to choose</span>
            <span className="text-sm text-muted">Read in 4 MB chunks, so size doesn't matter. Files never leave this {isDesktop ? 'computer' : 'browser'}.</span>
            {!isDesktop && <input type="file" multiple className="hidden" onChange={(e) => { start([...(e.target.files ?? [])]); e.target.value = ''; }} />}
          </label>
          {files.length > 0 && (
            <div className="space-y-3">
              {files.map((f) => {
                const pct = f.size ? Math.round((f.read / f.size) * 100) : 100;
                const want = expectedByFile.get(f.name);
                const verdict = want && f.digests ? (Object.values(f.digests).includes(want) ? 'ok' : 'bad') : null;
                return (
                  <Panel key={f.id}>
                    <div className="mb-2 flex items-center gap-3">
                      <span className="min-w-0 flex-1 truncate font-medium" title={f.name}>{f.name}</span>
                      <span className="text-sm text-muted">{fmtSize(f.size)}</span>
                      {verdict === 'ok' && <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">✓ checksum matches</span>}
                      {verdict === 'bad' && <span className="text-sm font-semibold text-red-600 dark:text-red-400">✗ checksum differs</span>}
                      {f.status === 'hashing' && <button className="btn !py-1 text-xs" onClick={() => f.job?.cancel()}>Cancel</button>}
                      {f.status !== 'hashing' && <button className="text-muted hover:text-ink" aria-label="Remove" onClick={() => setFiles((fs) => fs.filter((x) => x.id !== f.id))}>✕</button>}
                    </div>
                    {f.status === 'hashing' && (
                      <div className="flex items-center gap-3">
                        <div className="h-2 flex-1 overflow-hidden rounded-full" style={{ background: 'var(--line)' }}>
                          <div className="h-full rounded-full bg-accent-strong transition-[width]" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="w-12 text-right font-mono text-sm">{pct}%</span>
                      </div>
                    )}
                    {f.status === 'cancelled' && <p className="text-sm text-muted">Cancelled.</p>}
                    {f.status === 'error' && <p className="text-sm text-red-500">{f.error}</p>}
                    {f.digests && <DigestRows digests={f.digests} order={active.length ? active : (Object.keys(f.digests) as AlgorithmId[])} upper={upper} expected={expectedSet} />}
                  </Panel>
                );
              })}
            </div>
          )}
        </>
      )}

      <TextArea
        label="Verify against a checksum (optional)"
        value={expected}
        onChange={setExpected}
        rows={3}
        placeholder={'Paste an expected hash, or lines from a checksum file:\ne3b0c442…b855  ubuntu.iso\nSHA256 (ubuntu.iso) = e3b0c442…b855'}
      />
    </div>
  );
}
