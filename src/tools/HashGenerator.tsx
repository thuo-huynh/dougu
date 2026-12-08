import { useEffect, useState } from 'react';
import { HASH_ALGORITHMS, hashText } from '../lib/hash';
import { Checkbox, OutputRow, Panel, TextArea, usePersisted } from '../components/ui';

export default function HashGenerator() {
  const [input, setInput] = usePersisted('hash:in', 'hello world');
  const [upper, setUpper] = usePersisted('hash:upper', false);
  const [hashes, setHashes] = useState<Record<string, string>>({});
  useEffect(() => {
    let live = true;
    Promise.all(HASH_ALGORITHMS.map(async (a) => [a, await hashText(input, a)] as const)).then((r) => {
      if (live) setHashes(Object.fromEntries(r));
    });
    return () => {
      live = false;
    };
  }, [input]);
  return (
    <div className="space-y-4">
      <TextArea label="Text" value={input} onChange={setInput} rows={6} />
      <Checkbox label="Uppercase" checked={upper} onChange={setUpper} />
      <Panel>
        {HASH_ALGORITHMS.map((a) => (
          <OutputRow key={a} label={a} value={upper ? (hashes[a] ?? '').toUpperCase() : (hashes[a] ?? '')} />
        ))}
      </Panel>
    </div>
  );
}
