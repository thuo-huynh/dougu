import { useMemo } from 'react';
import { textStats } from '../lib/text';
import { TextArea, usePersisted } from '../components/ui';

export default function WordCounter() {
  const [input, setInput] = usePersisted('wc:in', '');
  const s = useMemo(() => textStats(input), [input]);
  const stats: [string, number | string][] = [
    ['Words', s.words],
    ['Characters', s.characters],
    ['No spaces', s.charactersNoSpaces],
    ['Lines', s.lines],
    ['Sentences', s.sentences],
    ['Paragraphs', s.paragraphs],
    ['Bytes (UTF-8)', s.bytes],
    ['Reading time', `${s.readingMinutes} min`],
  ];
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map(([k, v]) => (
          <div key={k} className="rounded-xl border border-line bg-panel p-3">
            <div className="text-xs font-semibold tracking-wide text-muted uppercase">{k}</div>
            <div className="mt-1 font-mono text-2xl">{v}</div>
          </div>
        ))}
      </div>
      <TextArea label="Text" value={input} onChange={setInput} rows={14} placeholder="Type or paste text…" />
    </div>
  );
}
