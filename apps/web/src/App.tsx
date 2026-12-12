import { Suspense, useCallback, useEffect, useState } from 'react';
import { CATEGORIES, TOOLS, type Tool } from './tools';
import { CommandPalette } from './components/CommandPalette';
import { usePersisted } from './components/ui';
import { TitleBar } from './components/TitleBar';
import { isDesktop } from './core/platform';
import { onShellEvents, setTrayPins } from './core/desktop';

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

function useHashRoute() {
  const read = () => window.location.hash.replace(/^#\/?/, '');
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const on = () => setRoute(read());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}

function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  return (
    <button
      className="btn !px-2"
      aria-label="Toggle dark mode"
      title="Toggle dark mode"
      onClick={() => {
        const next = !dark;
        setDark(next);
        document.documentElement.classList.toggle('dark', next);
        localStorage.setItem('theme', next ? 'dark' : 'light');
      }}
    >
      {dark ? '☀' : '☾'}
    </button>
  );
}

function ToolCard({ t, pinned, onPin }: { t: Tool; pinned: boolean; onPin: () => void }) {
  return (
    <div className="group relative rounded-xl border border-line bg-panel p-4 transition hover:-translate-y-0.5 hover:border-accent hover:shadow-lg hover:shadow-accent/5">
      <a href={`#/${t.id}`} className="absolute inset-0 rounded-xl" aria-label={t.name} />
      <div className="flex items-start justify-between">
        <span className="grid size-10 place-items-center rounded-lg bg-accent/12 font-mono text-sm font-semibold text-accent-strong dark:text-accent">{t.icon}</span>
        <button
          className={`relative z-10 text-lg transition ${pinned ? 'text-amber-500' : 'text-muted opacity-0 group-hover:opacity-100'}`}
          onClick={onPin}
          aria-label={pinned ? 'Unpin' : 'Pin'}
          title={pinned ? 'Unpin' : 'Pin to top'}
        >
          {pinned ? '★' : '☆'}
        </button>
      </div>
      <h3 className="mt-3 font-semibold">{t.name}</h3>
      <p className="mt-1 text-sm text-muted">{t.description}</p>
    </div>
  );
}

function Home({ pins, togglePin, recent }: { pins: string[]; togglePin: (id: string) => void; recent: string[] }) {
  const pinned = pins.map((id) => TOOLS.find((t) => t.id === id)).filter(Boolean) as Tool[];
  const recentTools = recent.map((id) => TOOLS.find((t) => t.id === id)).filter((t): t is Tool => !!t && !pins.includes(t.id));
  const section = (title: string, list: Tool[]) =>
    list.length > 0 && (
      <section key={title} className="mb-8">
        <h2 className="label mb-3">{title}</h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((t) => <ToolCard key={t.id} t={t} pinned={pins.includes(t.id)} onPin={() => togglePin(t.id)} />)}
        </div>
      </section>
    );
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Dougu</h1>
        <p className="mt-2 text-muted"><span lang="ja">道具</span>, the tools of the trade. {TOOLS.length} small tools for everyday dev work. Everything runs on your machine, and nothing you type leaves it.</p>
      </div>
      {section('Pinned', pinned)}
      {section('Recent', recentTools.slice(0, 3))}
      {CATEGORIES.map((c) => section(c, TOOLS.filter((t) => t.category === c)))}
    </div>
  );
}

export default function App() {
  const route = useHashRoute();
  const tool = TOOLS.find((t) => t.id === route);
  const [palette, setPalette] = useState(false);
  const [menu, setMenu] = useState(false);
  const [pins, setPins] = usePersisted<string[]>('pins', []);
  const [recent, setRecent] = usePersisted<string[]>('recent', []);
  // The Desktop app opens on the last Tool used; the logo still leads home.
  useEffect(() => {
    if (isDesktop && !window.location.hash && recent[0]) window.location.hash = `/${recent[0]}`;
  }, []);

  useEffect(() => {
    let off = () => {};
    onShellEvents({ openSearch: () => setPalette(true), openTool: (id) => (window.location.hash = `/${id}`) }).then((f) => (off = f));
    return () => off();
  }, []);

  useEffect(() => {
    setTrayPins(pins.map((id) => TOOLS.find((t) => t.id === id)).filter((t): t is Tool => !!t).map((t) => ({ id: t.id, name: t.name })));
  }, [pins]);

  const togglePin = useCallback((id: string) => setPins((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id])), [setPins]);

  useEffect(() => {
    document.title = tool ? `${tool.name} · Dougu` : 'Dougu · developer tools';
    setMenu(false);
    window.scrollTo(0, 0);
    if (tool) setRecent((r) => [tool.id, ...r.filter((x) => x !== tool.id)].slice(0, 6));
  }, [tool, setRecent]);

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPalette((p) => !p);
      } else if (e.key === '/' && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        setPalette(true);
      }
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, []);

  const Tool = tool?.component;

  return (
    <div className="min-h-full lg:flex">
      {isDesktop && <TitleBar onSearch={() => setPalette(true)} />}
      <aside className={`fixed top-[var(--tb)] bottom-0 left-0 z-40 w-64 shrink-0 overflow-y-auto border-r border-line bg-panel px-3 py-4 transition-transform lg:sticky lg:h-[calc(100vh-var(--tb))] lg:translate-x-0 ${menu ? 'translate-x-0' : '-translate-x-full'}`}>
        {!isDesktop && (
          <>
            <a href="#/" className="mb-4 flex items-center gap-2 px-2 font-bold tracking-tight">
              <img src={`${import.meta.env.BASE_URL}favicon.svg`} className="size-7" alt="" />
              Dougu
            </a>
            <button className="mb-4 flex w-full items-center justify-between rounded-lg border border-line px-3 py-2 text-sm text-muted hover:border-accent" onClick={() => setPalette(true)}>
              Search tools
              <kbd className="rounded border border-line px-1.5 font-mono text-xs">{isMac ? '⌘' : 'Ctrl'} K</kbd>
            </button>
          </>
        )}
        <nav>
          {CATEGORIES.map((c) => (
            <div key={c} className="mb-3">
              <p className="px-2 pb-1 text-[11px] font-semibold tracking-wider text-muted uppercase">{c}</p>
              {TOOLS.filter((t) => t.category === c).map((t) => (
                <a
                  key={t.id}
                  href={`#/${t.id}`}
                  className={`flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm transition ${t.id === route ? 'bg-accent/15 font-medium text-accent-strong dark:text-accent' : 'hover:bg-[var(--bg)]'}`}
                >
                  <span className="w-6 text-center font-mono text-[11px] text-muted">{t.icon}</span>
                  {t.name}
                </a>
              ))}
            </div>
          ))}
        </nav>
      </aside>
      {menu && <div className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={() => setMenu(false)} />}

      <div className="min-w-0 flex-1">
        <header className="sticky top-[var(--tb)] z-20 flex items-center gap-3 border-b border-line bg-[var(--bg)]/85 px-4 py-3 backdrop-blur lg:px-8">
          <button className="btn !px-2 lg:hidden" onClick={() => setMenu(true)} aria-label="Open menu">☰</button>
          {tool ? (
            <div className="min-w-0">
              <h1 className="truncate text-lg font-semibold">{tool.name}</h1>
            </div>
          ) : (
            <span className="font-semibold lg:hidden">Dougu</span>
          )}
          <div className="ml-auto flex items-center gap-2">
            {tool && (
              <button className="btn !px-2" onClick={() => togglePin(tool.id)} title={pins.includes(tool.id) ? 'Unpin' : 'Pin'}>
                <span className={pins.includes(tool.id) ? 'text-amber-500' : ''}>{pins.includes(tool.id) ? '★' : '☆'}</span>
              </button>
            )}
            <ThemeToggle />
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6 lg:px-8 lg:py-8">
          {Tool ? (
            <>
              <p className="mb-6 text-muted">{tool.description}</p>
              <Suspense fallback={<p className="text-muted">Loading…</p>}>
                <Tool key={tool.id} />
              </Suspense>
            </>
          ) : (
            <Home pins={pins} togglePin={togglePin} recent={recent} />
          )}
        </main>
      </div>

      <CommandPalette open={palette} onClose={() => setPalette(false)} onPick={(t) => (window.location.hash = `/${t.id}`)} />
    </div>
  );
}
