import { useEffect, useState } from 'react';

const isMac = /Mac/.test(navigator.platform);

/** The Desktop app's own title bar: logo, Tool search and window buttons in one row. */
export function TitleBar({ onSearch }: { onSearch: () => void }) {
  const [maximized, setMaximized] = useState(false);
  const win = () => import('@tauri-apps/api/window').then((m) => m.getCurrentWindow());

  useEffect(() => {
    let un: (() => void) | undefined;
    win().then(async (w) => {
      setMaximized(await w.isMaximized());
      un = await w.onResized(async () => setMaximized(await w.isMaximized()));
    });
    return () => un?.();
  }, []);

  const btn = 'grid h-full w-12 place-items-center text-ink/80 transition hover:bg-black/8 dark:hover:bg-white/10';
  return (
    // macOS keeps its own traffic-light buttons on the left (titleBarStyle: Overlay), so we leave room and draw none.
    <div data-tauri-drag-region className={`fixed inset-x-0 top-0 z-50 flex h-[var(--tb)] items-center gap-3 border-b border-line bg-[var(--chrome)] select-none ${isMac ? 'pr-3 pl-20' : 'pl-3'}`}>
      <a href="#/" className="flex items-center gap-2 text-sm font-semibold">
        <img src={`${import.meta.env.BASE_URL}favicon.svg`} className="size-5" alt="" />
        Dougu
      </a>
      <div data-tauri-drag-region className="flex flex-1 justify-center">
        <button onClick={onSearch} className="flex h-7 w-full max-w-md items-center justify-between rounded-md border border-line bg-panel/70 px-3 text-xs text-muted hover:border-accent">
          Search tools
          <kbd className="font-mono">{isMac ? '⌘' : 'Ctrl'} K</kbd>
        </button>
      </div>
      {!isMac && <div className="flex h-full">
        <button className={btn} aria-label="Minimise" onClick={() => win().then((w) => w.minimize())}>
          <svg width="10" height="10" viewBox="0 0 10 10"><path d="M0 5h10" stroke="currentColor" /></svg>
        </button>
        <button className={btn} aria-label={maximized ? 'Restore' : 'Maximise'} onClick={() => win().then((w) => w.toggleMaximize())}>
          {maximized ? (
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor"><path d="M2.5 2.5V.5h7v7h-2M.5 2.5h7v7h-7z" /></svg>
          ) : (
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor"><rect x=".5" y=".5" width="9" height="9" /></svg>
          )}
        </button>
        <button className={`${btn} hover:!bg-[#c42b1c] hover:!text-white`} aria-label="Close" onClick={() => win().then((w) => w.close())}>
          <svg width="10" height="10" viewBox="0 0 10 10" stroke="currentColor"><path d="M0 0l10 10M10 0L0 10" /></svg>
        </button>
      </div>}
    </div>
  );
}
