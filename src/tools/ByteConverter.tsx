import { useMemo } from 'react';
import { BYTE_UNITS, fmtNumber, humanDuration } from '../lib/misc';
import { Panel, usePersisted } from '../components/ui';

type Unit = (typeof BYTE_UNITS)[number][0];
const SPEEDS: [string, number][] = [['Mbit/s', 1e6 / 8], ['MB/s', 1e6], ['Gbit/s', 1e9 / 8], ['KB/s', 1e3]];

export default function ByteConverter() {
  const [amount, setAmount] = usePersisted('bytes:n', '1.5');
  const [unit, setUnit] = usePersisted<Unit>('bytes:unit', 'GB');
  const [speed, setSpeed] = usePersisted('bytes:speed', '100');
  const [speedUnit, setSpeedUnit] = usePersisted('bytes:sunit', 'Mbit/s');
  const bytes = useMemo(() => {
    const v = parseFloat(amount.replace(/,/g, ''));
    const f = BYTE_UNITS.find(([u]) => u === unit)?.[1] ?? 1;
    return Number.isFinite(v) ? v * f : null;
  }, [amount, unit]);
  const bps = (parseFloat(speed) || 0) * (SPEEDS.find(([u]) => u === speedUnit)?.[1] ?? 1);
  const groups = [
    ['Decimal (SI, 1000)', BYTE_UNITS.slice(0, 6)],
    ['Binary (IEC, 1024)', BYTE_UNITS.slice(6, 11)],
    ['Bits', BYTE_UNITS.slice(11)],
  ] as const;
  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <input className="input !py-2.5 !text-lg" value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" aria-label="Amount" />
        <select className="input !w-28" value={unit} onChange={(e) => setUnit(e.target.value as Unit)}>
          {BYTE_UNITS.map(([u]) => <option key={u}>{u}</option>)}
        </select>
      </div>
      {bytes !== null && (
        <div className="grid gap-4 md:grid-cols-3">
          {groups.map(([title, units]) => (
            <Panel key={title}>
              <p className="label">{title}</p>
              {units.map(([u, f]) => (
                <button key={u} className="flex w-full justify-between rounded px-1 py-1 text-left font-mono text-sm hover:bg-accent/10" onClick={() => { setAmount(fmtNumber(bytes / f).replace(/,/g, '')); setUnit(u); }}>
                  <span className="truncate">{fmtNumber(bytes / f)}</span><span className="ml-2 text-muted">{u}</span>
                </button>
              ))}
            </Panel>
          ))}
        </div>
      )}
      <Panel>
        <p className="label">Transfer time</p>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          at
          <input className="input !w-28 !py-1" value={speed} onChange={(e) => setSpeed(e.target.value)} inputMode="decimal" />
          <select className="input !w-auto !py-1" value={speedUnit} onChange={(e) => setSpeedUnit(e.target.value)}>
            {SPEEDS.map(([u]) => <option key={u}>{u}</option>)}
          </select>
          <span className="ml-2 font-mono text-lg font-semibold">{bytes !== null && bps > 0 ? humanDuration(bytes / bps) : '—'}</span>
        </div>
      </Panel>
    </div>
  );
}
