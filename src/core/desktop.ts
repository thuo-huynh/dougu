// Desktop-only wiring between the UI and the Tauri shell. Every function is a
// no-op in the Web app.
import { isDesktop } from './platform';

/** Marks <html> so CSS can switch to the Windows look, and to Mica when it was applied. */
export async function initDesktop() {
  if (!isDesktop) return;
  const root = document.documentElement;
  root.classList.add('desktop');
  try {
    const { invoke } = await import('@tauri-apps/api/core');
    const info = await invoke<{ mica: boolean }>('desktop_info');
    root.classList.toggle('mica', info.mica);
  } catch {
    /* keep the solid background */
  }
}

/** Listens for the Global shortcut and tray menu; returns an unsubscribe function. */
export async function onShellEvents(handlers: { openSearch: () => void; openTool: (id: string) => void }) {
  if (!isDesktop) return () => {};
  const { listen } = await import('@tauri-apps/api/event');
  const a = await listen('open-search', handlers.openSearch);
  const b = await listen<string>('open-tool', (e) => handlers.openTool(e.payload));
  return () => {
    a();
    b();
  };
}

export async function setTrayPins(pins: { id: string; name: string }[]) {
  if (!isDesktop) return;
  const { invoke } = await import('@tauri-apps/api/core');
  await invoke('set_tray_pins', { pins }).catch(() => {});
}
