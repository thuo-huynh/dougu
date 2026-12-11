/** True inside the Desktop app (Tauri webview), false in a normal browser. */
export const isDesktop = typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
