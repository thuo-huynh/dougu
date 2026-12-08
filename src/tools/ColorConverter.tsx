import { useMemo } from 'react';
import { contrast, formatColor, parseColor } from '../lib/color';
import { OutputRow, Panel, usePersisted } from '../components/ui';

export default function ColorConverter() {
  const [input, setInput] = usePersisted('color:in', '#1f9d74');
  const c = useMemo(() => parseColor(input), [input]);
  const f = c && formatColor(c);
  const ct = c && contrast(c);
  const grade = (r: number) => (r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : r >= 3 ? 'AA large' : 'fail');
  return (
    <div className="space-y-4">
      <div className="flex items-end gap-3">
        <div className="flex-1">
          <label className="label" htmlFor="col">Color (hex, rgb(), hsl())</label>
          <input id="col" className={`input ${input && !c ? '!border-red-500' : ''}`} value={input} onChange={(e) => setInput(e.target.value)} />
        </div>
        <input type="color" aria-label="Pick a color" className="h-10 w-14 cursor-pointer rounded-lg border border-line bg-panel" value={f ? f.hex.slice(0, 7) : '#000000'} onChange={(e) => setInput(e.target.value)} />
      </div>
      {f && ct && (
        <div className="grid gap-4 md:grid-cols-[200px_1fr]">
          <div className="h-48 rounded-xl border border-line" style={{ background: f.rgb }} />
          <Panel>
            <OutputRow label="HEX" value={f.hex} />
            <OutputRow label="RGB" value={f.rgb} />
            <OutputRow label="HSL" value={f.hsl} />
            <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg p-3 font-semibold text-white" style={{ background: f.rgb }}>White text · {ct.white.toFixed(2)} · {grade(ct.white)}</div>
              <div className="rounded-lg p-3 font-semibold text-black" style={{ background: f.rgb }}>Black text · {ct.black.toFixed(2)} · {grade(ct.black)}</div>
            </div>
          </Panel>
        </div>
      )}
    </div>
  );
}
