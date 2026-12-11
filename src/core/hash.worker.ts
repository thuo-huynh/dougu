/// <reference lib="webworker" />
// Runs the WASM Core off the main thread so hashing a large file never freezes the UI.
import init, { Hasher, hashBytes } from './pkg/workbench_core_wasm.js';
import wasmUrl from './pkg/workbench_core_wasm_bg.wasm?url';

export type WorkerRequest =
  | { type: 'bytes'; id: number; algorithms: string; data: Uint8Array; key?: Uint8Array }
  | { type: 'file'; id: number; algorithms: string; file: Blob; key?: Uint8Array; chunkSize: number }
  | { type: 'cancel'; id: number };

export type WorkerResponse =
  | { type: 'progress'; id: number; read: number; total: number }
  | { type: 'done'; id: number; digests: Record<string, string> }
  | { type: 'error'; id: number; message: string };

const ready = init({ module_or_path: wasmUrl });
const cancelled = new Set<number>();
const post = (m: WorkerResponse) => (self as unknown as DedicatedWorkerGlobalScope).postMessage(m);
const errMsg = (e: unknown) => (e instanceof Error ? e.message : String(e));

self.onmessage = async (ev: MessageEvent<WorkerRequest>) => {
  const msg = ev.data;
  if (msg.type === 'cancel') {
    cancelled.add(msg.id);
    return;
  }
  try {
    await ready;
    if (msg.type === 'bytes') {
      post({ type: 'done', id: msg.id, digests: JSON.parse(hashBytes(msg.algorithms, msg.data, msg.key)) });
      return;
    }
    const h = new Hasher(msg.algorithms, msg.key);
    try {
      const total = msg.file.size;
      for (let off = 0; off < total; off += msg.chunkSize) {
        if (cancelled.has(msg.id)) {
          cancelled.delete(msg.id);
          post({ type: 'error', id: msg.id, message: 'cancelled' });
          return;
        }
        const chunk = new Uint8Array(await msg.file.slice(off, off + msg.chunkSize).arrayBuffer());
        h.update(chunk);
        post({ type: 'progress', id: msg.id, read: Math.min(total, off + chunk.length), total });
      }
      post({ type: 'done', id: msg.id, digests: JSON.parse(h.finish()) });
    } finally {
      h.free();
    }
  } catch (e) {
    post({ type: 'error', id: msg.id, message: errMsg(e) });
  }
};
