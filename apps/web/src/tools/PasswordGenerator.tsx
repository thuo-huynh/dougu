import { useCallback, useEffect, useState } from 'react';
import { entropyBits, generatePassword, type PasswordOptions } from '../lib/password';
import { Checkbox, CopyButton, Panel, usePersisted } from '../components/ui';

export default function PasswordGenerator() {
  const [o, setO] = usePersisted<PasswordOptions>('pw:opts', { length: 20, lower: true, upper: true, digits: true, symbols: true, avoidAmbiguous: false });
  const [pw, setPw] = useState('');
  const regen = useCallback(() => setPw(generatePassword(o)), [o]);
  useEffect(regen, [regen]);
  const bits = entropyBits(o);
  const strength = bits >= 100 ? 'Very strong' : bits >= 70 ? 'Strong' : bits >= 50 ? 'Fair' : 'Weak';
  const set = <K extends keyof PasswordOptions>(k: K, v: PasswordOptions[K]) => setO({ ...o, [k]: v });
  return (
    <div className="space-y-4">
      <Panel className="flex flex-wrap items-center gap-3">
        <code className="min-w-0 flex-1 font-mono text-lg break-all">{pw || '—'}</code>
        <CopyButton value={pw} />
        <button className="btn-primary" onClick={regen}>Regenerate</button>
      </Panel>
      <div className="flex items-center gap-3 text-sm">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-line" style={{ background: 'var(--line)' }}>
          <div className="h-full rounded-full bg-accent-strong transition-all" style={{ width: `${Math.min(100, bits / 1.28)}%` }} />
        </div>
        <span className="w-44 text-right text-muted">{strength} · ~{bits} bits</span>
      </div>
      <label className="flex items-center gap-3 text-sm">
        Length
        <input type="range" min={4} max={128} value={o.length} onChange={(e) => set('length', +e.target.value)} className="flex-1 accent-[var(--color-accent-strong)]" />
        <span className="w-10 text-right font-mono">{o.length}</span>
      </label>
      <div className="flex flex-wrap gap-5">
        <Checkbox label="a–z" checked={o.lower} onChange={(v) => set('lower', v)} />
        <Checkbox label="A–Z" checked={o.upper} onChange={(v) => set('upper', v)} />
        <Checkbox label="0–9" checked={o.digits} onChange={(v) => set('digits', v)} />
        <Checkbox label="Symbols" checked={o.symbols} onChange={(v) => set('symbols', v)} />
        <Checkbox label="Avoid look-alikes (Il1O0o)" checked={o.avoidAmbiguous} onChange={(v) => set('avoidAmbiguous', v)} />
      </div>
      <p className="text-sm text-muted">Generated with crypto.getRandomValues. Passwords are never saved.</p>
    </div>
  );
}
