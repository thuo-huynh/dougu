import { useEffect, useRef, useState } from 'react';
import { searchTools, type Tool } from '../tools';

export function CommandPalette({ open, onClose, onPick }: { open: boolean; onClose: () => void; onPick: (t: Tool) => void }) {
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const results = searchTools(q);

  useEffect(() => {
    if (open) {
      setQ('');
      setSel(0);
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  if (!open) return null;
  const pick = (t?: Tool) => {
    if (!t) return;
    onPick(t);
    onClose();
  };
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-4 pt-[12vh] backdrop-blur-sm" onMouseDown={onClose}>
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-line bg-panel shadow-2xl" onMouseDown={(e) => e.stopPropagation()}>
        <input
          ref={inputRef}
          autoFocus
          className="w-full border-b border-line bg-transparent px-4 py-3.5 text-base outline-none"
          placeholder="Search tools…"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setSel(0);
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(results.length - 1, s + 1)); }
            else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); }
            else if (e.key === 'Enter') pick(results[sel]);
            else if (e.key === 'Escape') onClose();
          }}
        />
        <ul className="max-h-80 overflow-y-auto p-1.5">
          {results.length === 0 && <li className="px-3 py-6 text-center text-sm text-muted">No tool matches “{q}”.</li>}
          {results.map((t, i) => (
            <li key={t.id}>
              <button
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left ${i === sel ? 'bg-accent/15' : ''}`}
                onMouseEnter={() => setSel(i)}
                onClick={() => pick(t)}
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-md border border-line font-mono text-xs text-accent-strong dark:text-accent">{t.icon}</span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium">{t.name}</span>
                  <span className="block truncate text-xs text-muted">{t.description}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
