/** True inside the Desktop app (Tauri webview), false in a normal browser. */
export const isDesktop = typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

/** True on macOS (and iPhone/iPad): shortcuts show ⌘, and the Desktop app uses the system traffic lights. */
export const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);
