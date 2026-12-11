/* tslint:disable */
/* eslint-disable */

/**
 * Streaming hasher: `new Hasher("sha256,md5", key?)`, then `update(chunk)`
 * as many times as needed, then `finish()` for a JSON object of hex digests.
 */
export class Hasher {
    free(): void;
    [Symbol.dispose](): void;
    finish(): string;
    constructor(algorithms: string, hmac_key?: Uint8Array | number[] | null);
    update(data: Uint8Array | number[]): void;
}

/**
 * Algorithm ids that could have produced a hex digest of this length.
 */
export function algorithmsForLength(len: number): string;

/**
 * One-shot hash of a byte array.
 */
export function hashBytes(algorithms: string, data: Uint8Array | number[], hmac_key?: Uint8Array | number[] | null): string;

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly __wbg_hasher_free: (a: number, b: number) => void;
    readonly algorithmsForLength: (a: number) => [number, number];
    readonly hashBytes: (a: number, b: number, c: number, d: number, e: number, f: number) => [number, number, number, number];
    readonly hasher_finish: (a: number) => [number, number, number, number];
    readonly hasher_new: (a: number, b: number, c: number, d: number) => [number, number, number];
    readonly hasher_update: (a: number, b: number, c: number) => [number, number];
    readonly __wbindgen_externrefs: WebAssembly.Table;
    readonly __wbindgen_free: (a: number, b: number, c: number) => void;
    readonly __wbindgen_malloc: (a: number, b: number) => number;
    readonly __wbindgen_realloc: (a: number, b: number, c: number, d: number) => number;
    readonly __externref_table_dealloc: (a: number) => void;
    readonly __wbindgen_start: () => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
export default function __wbg_init (module_or_path: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
