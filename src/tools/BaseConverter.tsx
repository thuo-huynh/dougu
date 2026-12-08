import { useMemo, useState } from 'react';
import { groupDigits, parseBigInt } from '../lib/misc';
import { Checkbox, CopyButton, Panel, usePersisted } from '../components/ui';

const BASES = [
  { base: 10, label: 'Decimal', group: 3, sep: ',' },
  { base: 16, label: 'Hex', group: 2, sep: ' ' },
  { base: 2, label: 'Binary', group: 4, sep: ' ' },
  { base: 8, label: 'Octal', group: 3, sep: ' ' },
];
const OPS = ['AND', 'OR', 'XOR', '<<', '>>'] as const;

export default function BaseConverter() {
  const [value, setValue] = usePersisted('base:val', '255');
  const [grouped, setGrouped] = usePersisted('base:group', true);
  const [custom, setCustom] = usePersisted('base:custom', 36);
  const [editing, setEditing] = useState<{ base: number; text: string } | null>(null);
  const [opB, setOpB] = usePersisted('base:b', '0x0f');
  const [op, setOp] = usePersisted<(typeof OPS)[number]>('base:op', 'AND');

  const n = useMemo(() => { try { return parseBigInt(value, 10); } catch { return null; } }, [value]);
  const fmt = (b: number, g?: number, sep = ' ') => {
    if (n === null) return '';
    const s = n.toString(b);
    return grouped && g ? groupDigits(s, g, sep) : s;
  };
  const onEdit = (base: number, text: string) => {
    setEditing({ base, text });
    try { setValue(parseBigInt(text, base).toString()); } catch { /* keep last good value */ }
  };
  const b = useMemo(() => {
    const s = opB.trim().toLowerCase();
    try { return s.startsWith('0x') ? parseBigInt(s, 16) : s.startsWith('0b') ? parseBigInt(s, 2) : parseBigInt(s, 10); } catch { return null; }
  }, [opB]);
  const result = n !== null && b !== null ? (op === 'AND' ? n & b : op === 'OR' ? n | b : op === 'XOR' ? n ^ b : op === '<<' ? n << b : n >> b) : null;
  const bad = (base: number) => editing?.base === base && (() => { try { parseBigInt(editing.text, base); return false; } catch { return true; } })();

  return (
    <div className="space-y-4">
      <Panel className="space-y-3">
        {[...BASES, { base: custom, label: `Base ${custom}`, group: 0, sep: '' }].map(({ base, label, group, sep }, i) => (
          <div key={i} className="grid items-center gap-2 sm:grid-cols-[110px_1fr_auto]">
            {i === 4 ? (
              <label className="flex items-center gap-1 text-sm font-medium">Base <input type="number" min={2} max={36} className="input !w-16 !px-2 !py-1" value={custom} onChange={(e) => setCustom(Math.min(36, Math.max(2, +e.target.value || 2)))} /></label>
            ) : <span className="text-sm font-medium">{label}</span>}
            <input
              className={`input ${bad(base) ? '!border-red-500' : ''}`}
              value={editing?.base === base ? editing.text : fmt(base, group, sep)}
              onFocus={() => setEditing({ base, text: fmt(base) })}
              onBlur={() => setEditing(null)}
              onChange={(e) => onEdit(base, e.target.value)}
              spellCheck={false}
            />
            <CopyButton value={fmt(base)} />
          </div>
        ))}
      </Panel>
      <div className="flex flex-wrap gap-4">
        <Checkbox label="Group digits" checked={grouped} onChange={setGrouped} />
        {n !== null && <span className="text-sm text-muted">{n.toString(2).replace('-', '').length} bits{n >= 0n && n <= 0xffffffffn ? ` · fits in uint32` : ''}{n >= 0n && n <= 0x10ffffn ? ` · char ${JSON.stringify(String.fromCodePoint(Number(n)))}` : ''}</span>}
      </div>
      <Panel>
        <p className="label">Bitwise</p>
        <div className="flex flex-wrap items-center gap-2 font-mono text-sm">
          <span>{value || '?'}</span>
          <select className="input !w-auto !py-1" value={op} onChange={(e) => setOp(e.target.value as (typeof OPS)[number])}>
            {OPS.map((o) => <option key={o}>{o}</option>)}
          </select>
          <input className="input !w-40 !py-1" value={opB} onChange={(e) => setOpB(e.target.value)} placeholder="0x0f, 0b1010, 12" />
          <span>=</span>
          <span className="font-semibold">{result === null ? '—' : `${result} · 0x${result.toString(16)} · 0b${result.toString(2)}`}</span>
        </div>
      </Panel>
    </div>
  );
}
