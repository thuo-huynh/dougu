import { useMemo, type ReactNode } from 'react';
import { runRegex } from '../lib/regex';
import { Checkbox, Panel, TextArea, usePersisted } from '../components/ui';

const FLAGS = [
  ['i', 'Ignore case'],
  ['m', 'Multiline'],
  ['s', 'Dot matches newline'],
  ['u', 'Unicode'],
] as const;

export default function RegexTester() {
  const [pattern, setPattern] = usePersisted('re:p', '(?<user>[\\w.]+)@(?<domain>[\\w.-]+\\.\\w+)');
  const [flags, setFlags] = usePersisted('re:f', 'i');
  const [text, setText] = usePersisted('re:t', 'Contact: alice@example.com, bob.smith@mail.co.uk\nnot-an-email@');
  const res = useMemo(() => {
    if (!pattern) return { matches: [], err: null };
    try {
      return { matches: runRegex(pattern, flags, text), err: null };
    } catch (e) {
      return { matches: [], err: (e as Error).message };
    }
  }, [pattern, flags, text]);

  const highlighted = useMemo(() => {
    const out: ReactNode[] = [];
    let last = 0;
    res.matches.forEach((m, i) => {
      if (!m.text) return;
      out.push(text.slice(last, m.index));
      out.push(<mark key={i} className="rounded bg-accent/30 px-0.5 text-inherit">{m.text}</mark>);
      last = m.index + m.text.length;
    });
    out.push(text.slice(last));
    return out;
  }, [res.matches, text]);

  return (
    <div className="space-y-4">
      <div>
        <label className="label" htmlFor="re">Pattern</label>
        <div className="flex items-center gap-2 font-mono">
          <span className="text-muted">/</span>
          <input id="re" className={`input ${res.err ? '!border-red-500' : ''}`} value={pattern} onChange={(e) => setPattern(e.target.value)} spellCheck={false} />
          <span className="text-muted">/{flags}g</span>
        </div>
        {res.err && <p className="mt-1.5 text-sm text-red-500">{res.err}</p>}
      </div>
      <div className="flex flex-wrap gap-4">
        {FLAGS.map(([f, label]) => (
          <Checkbox key={f} label={`${label} (${f})`} checked={flags.includes(f)} onChange={(on) => setFlags(on ? flags + f : flags.replace(f, ''))} />
        ))}
      </div>
      <TextArea label="Test text" value={text} onChange={setText} rows={6} />
      <div>
        <p className="label">{res.matches.length} match{res.matches.length === 1 ? '' : 'es'}</p>
        <pre className="rounded-xl border border-line bg-panel p-4 font-mono text-sm whitespace-pre-wrap">{highlighted}</pre>
      </div>
      {res.matches.length > 0 && res.matches.some((m) => m.groups.length) && (
        <Panel className="overflow-x-auto">
          <table className="w-full text-left font-mono text-sm">
            <thead className="text-xs text-muted uppercase">
              <tr>
                <th className="py-1 pr-4">#</th>
                <th className="py-1 pr-4">Match</th>
                {res.matches[0].named
                  ? Object.keys(res.matches[0].named).map((k) => <th key={k} className="py-1 pr-4">{k}</th>)
                  : res.matches[0].groups.map((_, i) => <th key={i} className="py-1 pr-4">${i + 1}</th>)}
              </tr>
            </thead>
            <tbody>
              {res.matches.slice(0, 200).map((m, i) => (
                <tr key={i} className="border-t border-line">
                  <td className="py-1 pr-4 text-muted">{i + 1}</td>
                  <td className="py-1 pr-4">{m.text}</td>
                  {(m.named ? Object.values(m.named) : m.groups).map((g, j) => <td key={j} className="py-1 pr-4">{g ?? '—'}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      )}
    </div>
  );
}
