import { useMemo } from 'react';
import { escapeString, unescapeString, type EscapeKind } from '../lib/escape';
import { Segmented, TextArea, usePersisted } from '../components/ui';

const KINDS = ['JSON', 'JavaScript', 'HTML', 'SQL', 'Regex', 'Shell'] as const;
const HINTS: Record<EscapeKind, string> = {
  JSON: 'Escapes quotes, backslashes, control characters for a JSON string.',
  JavaScript: 'Safe inside single, double or backtick quotes.',
  HTML: 'Converts & < > " \' to entities. Unescape understands every named entity.',
  SQL: "Doubles single quotes for a '...' literal. Use parameterised queries in real code.",
  Regex: 'Escapes regex metacharacters so the text matches literally.',
  Shell: 'Wraps in single quotes for POSIX shells (bash, zsh).',
};

export default function StringEscape() {
  const [kind, setKind] = usePersisted<EscapeKind>('esc:kind', 'JSON');
  const [mode, setMode] = usePersisted<'Escape' | 'Unescape'>('esc:mode', 'Escape');
  const [input, setInput] = usePersisted('esc:in', 'She said "xin chào"\nand left a <b>tag</b> & a \\ backslash.');
  const res = useMemo(() => {
    try {
      return { out: mode === 'Escape' ? escapeString(input, kind) : unescapeString(input, kind), err: null };
    } catch (e) {
      return { out: '', err: (e as Error).message };
    }
  }, [input, kind, mode]);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <Segmented value={kind} options={KINDS} onChange={setKind} />
        <Segmented value={mode} options={['Escape', 'Unescape'] as const} onChange={setMode} />
        <button className="btn" disabled={!res.out} onClick={() => { setInput(res.out); setMode(mode === 'Escape' ? 'Unescape' : 'Escape'); }}>⇄ Swap</button>
      </div>
      <p className="text-sm text-muted">{HINTS[kind]}</p>
      <div className="grid gap-4 lg:grid-cols-2">
        <TextArea label="Input" value={input} onChange={setInput} rows={12} error={res.err} />
        <TextArea label="Output" value={res.out} readOnly rows={12} />
      </div>
    </div>
  );
}
