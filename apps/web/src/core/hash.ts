// The one place the UI asks for hashes. In the browser it runs the WASM Core in a
// worker; in the Desktop app, files go to the Rust Core by path (see apps/desktop).
import { isDesktop } from './platform';
import type { WorkerRequest, WorkerResponse } from './hash.worker';

export const ALGORITHMS = [
  { id: 'md5', label: 'MD5', hmac: true },
  { id: 'sha1', label: 'SHA-1', hmac: true },
  { id: 'sha256', label: 'SHA-256', hmac: true },
  { id: 'sha384', label: 'SHA-384', hmac: true },
  { id: 'sha512', label: 'SHA-512', hmac: true },
  { id: 'sha3-256', label: 'SHA3-256', hmac: true },
  { id: 'sha3-512', label: 'SHA3-512', hmac: true },
  { id: 'blake3', label: 'BLAKE3', hmac: false },
  { id: 'crc32', label: 'CRC32', hmac: false },
] as const;
export type AlgorithmId = (typeof ALGORITHMS)[number]['id'];
export type Digests = Partial<Record<AlgorithmId, string>>;

export class CancelledError extends Error {
  constructor() {
    super('cancelled');
  }
}

/** A file the Desktop app can read itself, so the webview never loads it. */
export interface DiskFile {
  path: string;
  name: string;
  size: number;
}

export interface HashJob {
  promise: Promise<Digests>;
  cancel: () => void;
}

const CHUNK = 4 * 1024 * 1024;
let worker: Worker | null = null;
let nextId = 1;
const pending = new Map<number, { resolve: (d: Digests) => void; reject: (e: Error) => void; onProgress?: (read: number, total: number) => void }>();

function getWorker(): Worker {
  if (worker) return worker;
  worker = new Worker(new URL('./hash.worker.ts', import.meta.url), { type: 'module' });
  worker.onmessage = (ev: MessageEvent<WorkerResponse>) => {
    const m = ev.data;
    const p = pending.get(m.id);
    if (!p) return;
    if (m.type === 'progress') p.onProgress?.(m.read, m.total);
    else {
      pending.delete(m.id);
      if (m.type === 'done') p.resolve(m.digests as Digests);
      else p.reject(m.message === 'cancelled' ? new CancelledError() : new Error(m.message));
    }
  };
  return worker;
}

type JobRequest = WorkerRequest extends infer R ? (R extends { type: 'bytes' | 'file' } ? Omit<R, 'id'> : never) : never;

function run(req: JobRequest, onProgress?: (read: number, total: number) => void): HashJob {
  const id = nextId++;
  const w = getWorker();
  const promise = new Promise<Digests>((resolve, reject) => {
    pending.set(id, { resolve, reject, onProgress });
    w.postMessage({ ...req, id } as WorkerRequest);
  });
  return { promise, cancel: () => w.postMessage({ type: 'cancel', id } satisfies WorkerRequest) };
}

export function hashBytes(algorithms: AlgorithmId[], data: Uint8Array, key?: Uint8Array): Promise<Digests> {
  return run({ type: 'bytes', algorithms: algorithms.join(','), data, key }).promise;
}

export function hashFile(
  file: File | DiskFile,
  algorithms: AlgorithmId[],
  key: Uint8Array | undefined,
  onProgress: (read: number, total: number) => void,
): HashJob {
  if (file instanceof Blob) return run({ type: 'file', algorithms: algorithms.join(','), file, key, chunkSize: CHUNK }, onProgress);
  if (!isDesktop) throw new Error('Reading files by path needs the Desktop app.');
  return hashDiskFile(file, algorithms, key, onProgress);
}

function hashDiskFile(file: DiskFile, algorithms: AlgorithmId[], key: Uint8Array | undefined, onProgress: (read: number, total: number) => void): HashJob {
  const jobId = `h${Date.now()}-${nextId++}`;
  let unlisten: (() => void) | undefined;
  const promise = (async () => {
    const { invoke } = await import('@tauri-apps/api/core');
    const { listen } = await import('@tauri-apps/api/event');
    unlisten = await listen<{ jobId: string; read: number; total: number }>('hash-progress', (e) => {
      if (e.payload.jobId === jobId) onProgress(e.payload.read, e.payload.total);
    });
    try {
      return await invoke<Digests>('hash_file', { jobId, path: file.path, algorithms, hmacKey: key ? Array.from(key) : null });
    } catch (e) {
      throw String(e) === 'cancelled' ? new CancelledError() : new Error(String(e));
    } finally {
      unlisten?.();
    }
  })();
  return {
    promise,
    cancel: () => {
      import('@tauri-apps/api/core').then(({ invoke }) => invoke('cancel_hash', { jobId }));
    },
  };
}

/** Lets the Desktop app pick files by path, so huge files are never loaded into the webview. */
export async function pickDiskFiles(): Promise<DiskFile[]> {
  const { open } = await import('@tauri-apps/plugin-dialog');
  const { invoke } = await import('@tauri-apps/api/core');
  const picked = await open({ multiple: true, directory: false });
  const paths = picked === null ? [] : Array.isArray(picked) ? picked : [picked];
  return Promise.all(paths.map((p) => invoke<DiskFile>('file_info', { path: p })));
}

/** Parses `hash  file`, `hash *file`, `SHA256 (file) = hash` or a bare hash, one per line. */
export function parseChecksums(text: string): { hex: string; file?: string }[] {
  const out: { hex: string; file?: string }[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const l = raw.trim();
    if (!l || l.startsWith('#')) continue;
    const bsd = l.match(/^[\w-]+ \((.+)\) ?= ?([0-9a-fA-F]+)$/);
    if (bsd) {
      out.push({ hex: bsd[2].toLowerCase(), file: bsd[1] });
      continue;
    }
    const gnu = l.match(/^([0-9a-fA-F]{8,})(?:\s+\*?(.+))?$/);
    if (gnu) out.push({ hex: gnu[1].toLowerCase(), file: gnu[2]?.trim() || undefined });
  }
  return out;
}
