import { useEffect, useState, type ReactNode } from 'react';

export function CopyButton({ value, label = 'Copy' }: { value: string; label?: string }) {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setDone(false), 1200);
    return () => clearTimeout(t);
  }, [done]);
  return (
    <button
      type="button"
      className="btn !px-2 !py-1 text-xs"
      disabled={!value}
      onClick={() => navigator.clipboard.writeText(value).then(() => setDone(true))}
    >
      {done ? 'Copied ✓' : label}
    </button>
  );
}

interface TextAreaProps {
  label: string;
  value: string;
  onChange?: (v: string) => void;
  placeholder?: string;
  rows?: number;
  readOnly?: boolean;
  actions?: ReactNode;
  error?: string | null;
}

export function TextArea({ label, value, onChange, placeholder, rows = 10, readOnly, actions, error }: TextAreaProps) {
  return (
    <div className="flex min-w-0 flex-col">
      <div className="mb-1.5 flex h-7 items-center justify-between gap-2">
        <span className="label !mb-0">{label}</span>
        <div className="flex items-center gap-1.5">
          {actions}
          {readOnly && <CopyButton value={value} />}
        </div>
      </div>
      <textarea
        className={`input resize-y leading-relaxed ${readOnly ? 'bg-app' : ''} ${error ? '!border-red-500' : ''}`}
        rows={rows}
        value={value}
        readOnly={readOnly}
        spellCheck={false}
        placeholder={placeholder}
        onChange={(e) => onChange?.(e.target.value)}
      />
      {error && <p className="mt-1.5 text-sm text-red-500">{error}</p>}
    </div>
  );
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: readonly T[] | { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  const opts = (options as (T | { value: T; label: string })[]).map((o) =>
    typeof o === 'string' ? { value: o, label: o } : o,
  );
  return (
    <div className="inline-flex flex-wrap rounded-lg border border-line bg-panel p-0.5">
      {opts.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={`rounded-md px-3 py-1 text-sm font-medium transition ${
            o.value === value ? 'bg-accent-strong text-white' : 'text-muted hover:text-ink'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Checkbox({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-sm select-none">
      <input type="checkbox" className="size-4 accent-[var(--color-accent-strong)]" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

export function OutputRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 border-b border-line py-2 last:border-0">
      <span className="w-36 shrink-0 text-xs font-semibold tracking-wide text-muted uppercase">{label}</span>
      <code className="min-w-0 flex-1 truncate font-mono text-sm" title={value}>{value}</code>
      <CopyButton value={value} />
    </div>
  );
}

export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-xl border border-line bg-panel p-4 ${className}`}>{children}</div>;
}

/** useState that persists to localStorage, so each tool remembers its last input. */
export function usePersisted<T>(key: string, initial: T) {
  const [v, setV] = useState<T>(() => {
    try {
      // `wb:` (from the old name, Workbench) is kept so saved input survives the rename.
      const raw = localStorage.getItem(`wb:${key}`);
      return raw === null ? initial : (JSON.parse(raw) as T);
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(`wb:${key}`, JSON.stringify(v));
    } catch {
      /* storage full or disabled */
    }
  }, [key, v]);
  return [v, setV] as const;
}
