import { useCallback, useState } from 'react';
import { Checkbox, TextArea, usePersisted } from '../components/ui';

function uuidV7(): string {
  const b = crypto.getRandomValues(new Uint8Array(16));
  const ts = Date.now();
  for (let i = 0; i < 6; i++) b[i] = Math.floor(ts / 2 ** (8 * (5 - i))) & 0xff;
  b[6] = (b[6] & 0x0f) | 0x70;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export default function UuidGenerator() {
  const [count, setCount] = usePersisted('uuid:n', 5);
  const [v7, setV7] = usePersisted('uuid:v7', false);
  const [upper, setUpper] = usePersisted('uuid:upper', false);
  const [noDash, setNoDash] = usePersisted('uuid:nodash', false);
  const make = useCallback(
    () =>
      Array.from({ length: count }, () => {
        let u = v7 ? uuidV7() : crypto.randomUUID();
        if (noDash) u = u.replace(/-/g, '');
        return upper ? u.toUpperCase() : u;
      }).join('\n'),
    [count, v7, upper, noDash],
  );
  const [out, setOut] = useState(make);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-sm">
          How many
          <input type="number" min={1} max={500} className="input !w-24" value={count} onChange={(e) => setCount(Math.min(500, Math.max(1, +e.target.value || 1)))} />
        </label>
        <Checkbox label="v7 (time-ordered)" checked={v7} onChange={setV7} />
        <Checkbox label="Uppercase" checked={upper} onChange={setUpper} />
        <Checkbox label="No dashes" checked={noDash} onChange={setNoDash} />
        <button className="btn-primary" onClick={() => setOut(make())}>Generate</button>
      </div>
      <TextArea label={v7 ? 'UUID v7' : 'UUID v4'} value={out} readOnly rows={Math.min(20, Math.max(6, count))} />
    </div>
  );
}
