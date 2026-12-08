import { useState } from 'react';
import { octalToSymbolic, symbolicToOctal } from '../lib/misc';
import { CopyButton, Panel, usePersisted } from '../components/ui';

const WHO = ['Owner', 'Group', 'Others'];
const BITS: [number, string][] = [[4, 'Read'], [2, 'Write'], [1, 'Execute']];
const SPECIAL: [number, string][] = [[4, 'setuid'], [2, 'setgid'], [1, 'sticky']];

export default function ChmodCalculator() {
  const [oct, setOct] = usePersisted('chmod:oct', '755');
  const [symInput, setSymInput] = useState<string | null>(null);
  const [err, setErr] = useState('');
  const d = oct.padStart(4, '0').split('').map(Number);
  const toggle = (pos: number, bit: number) => {
    const n = [...d];
    n[pos] ^= bit;
    setOct(n[0] ? n.join('') : n.slice(1).join(''));
    setSymInput(null);
  };
  let sym = '';
  try { sym = octalToSymbolic(oct); } catch { sym = ''; }
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Octal</label>
          <input className="input !py-2.5 !text-2xl" value={oct} maxLength={4} onChange={(e) => { setOct(e.target.value.replace(/[^0-7]/g, '')); setSymInput(null); }} />
        </div>
        <div>
          <label className="label">Symbolic</label>
          <input className={`input !py-2.5 !text-2xl ${err ? '!border-red-500' : ''}`} value={symInput ?? sym} onChange={(e) => {
            setSymInput(e.target.value);
            try { setOct(symbolicToOctal(e.target.value)); setErr(''); } catch (x) { setErr((x as Error).message); }
          }} />
          {err && <p className="mt-1 text-sm text-red-500">{err}</p>}
        </div>
      </div>
      <Panel>
        <table className="w-full text-sm">
          <thead><tr><th></th>{BITS.map(([, n]) => <th key={n} className="pb-2 font-medium text-muted">{n}</th>)}</tr></thead>
          <tbody>
            {WHO.map((w, i) => (
              <tr key={w} className="border-t border-line">
                <td className="py-2 font-medium">{w}</td>
                {BITS.map(([b, n]) => (
                  <td key={n} className="text-center"><input type="checkbox" aria-label={`${w} ${n}`} className="size-4 accent-[var(--color-accent-strong)]" checked={!!(d[i + 1] & b)} onChange={() => toggle(i + 1, b)} /></td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-3 flex flex-wrap gap-5 border-t border-line pt-3 text-sm">
          {SPECIAL.map(([b, n]) => (
            <label key={n} className="flex items-center gap-2"><input type="checkbox" className="size-4 accent-[var(--color-accent-strong)]" checked={!!(d[0] & b)} onChange={() => toggle(0, b)} />{n}</label>
          ))}
        </div>
      </Panel>
      <Panel className="flex items-center gap-3">
        <code className="flex-1 font-mono">chmod {oct} file</code>
        <CopyButton value={`chmod ${oct} `} />
      </Panel>
      <div className="flex flex-wrap gap-2">
        {['644', '755', '600', '700', '775', '444'].map((p) => <button key={p} className="btn !py-1 font-mono text-xs" onClick={() => { setOct(p); setSymInput(null); }}>{p}</button>)}
      </div>
    </div>
  );
}
