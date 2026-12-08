import { useMemo } from 'react';
import { diffLines, diffWordsWithSpace } from 'diff';
import { Segmented, TextArea, usePersisted } from '../components/ui';

export default function TextDiff() {
  const [a, setA] = usePersisted('diff:a', 'The quick brown fox\njumps over\nthe lazy dog');
  const [b, setB] = usePersisted('diff:b', 'The quick red fox\njumps over\nthe sleepy dog\nand runs');
  const [mode, setMode] = usePersisted<'Lines' | 'Words'>('diff:mode', 'Lines');
  const parts = useMemo(() => (mode === 'Lines' ? diffLines(a, b) : diffWordsWithSpace(a, b)), [a, b, mode]);
  const added = parts.filter((p) => p.added).reduce((n, p) => n + (p.count ?? 0), 0);
  const removed = parts.filter((p) => p.removed).reduce((n, p) => n + (p.count ?? 0), 0);
  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <TextArea label="Original" value={a} onChange={setA} rows={10} />
        <TextArea label="Changed" value={b} onChange={setB} rows={10} />
      </div>
      <div className="flex items-center gap-4">
        <Segmented value={mode} options={['Lines', 'Words'] as const} onChange={setMode} />
        <span className="text-sm text-muted">
          <span className="text-emerald-600 dark:text-emerald-400">+{added}</span> / <span className="text-red-600 dark:text-red-400">−{removed}</span> {mode.toLowerCase()}
        </span>
      </div>
      <pre className="overflow-auto rounded-xl border border-line bg-panel p-4 font-mono text-sm leading-relaxed whitespace-pre-wrap">
        {parts.map((p, i) => (
          <span
            key={i}
            className={
              p.added
                ? 'bg-emerald-500/20 text-emerald-800 dark:text-emerald-300'
                : p.removed
                  ? 'bg-red-500/20 text-red-800 line-through decoration-red-500/50 dark:text-red-300'
                  : ''
            }
          >
            {p.value}
          </span>
        ))}
      </pre>
    </div>
  );
}
