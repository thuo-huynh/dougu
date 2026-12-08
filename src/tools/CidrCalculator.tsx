import { useMemo } from 'react';
import { cidr } from '../lib/network';
import { OutputRow, Panel, usePersisted } from '../components/ui';

export default function CidrCalculator() {
  const [input, setInput] = usePersisted('cidr:in', '192.168.1.130/26');
  const res = useMemo(() => { try { return { s: cidr(input), err: null }; } catch (e) { return { s: null, err: (e as Error).message }; } }, [input]);
  const prefix = res.s?.prefix ?? Number(input.split('/')[1] ?? 24);
  const ip = input.split(/[/\s]/)[0];
  return (
    <div className="space-y-4">
      <div>
        <label className="label" htmlFor="cidr">IPv4 with prefix or mask</label>
        <input id="cidr" className={`input !py-2.5 !text-lg ${res.err ? '!border-red-500' : ''}`} value={input} onChange={(e) => setInput(e.target.value)} placeholder="10.0.0.0/16 or 10.0.0.1 255.255.0.0" />
        {res.err && <p className="mt-1.5 text-sm text-red-500">{res.err}</p>}
      </div>
      <label className="flex items-center gap-3 text-sm">
        Prefix
        <input type="range" min={0} max={32} value={Number.isFinite(prefix) ? prefix : 24} onChange={(e) => setInput(`${ip}/${e.target.value}`)} className="flex-1 accent-[var(--color-accent-strong)]" />
        <span className="w-10 font-mono">/{prefix}</span>
      </label>
      {res.s && (
        <Panel>
          <OutputRow label="Network" value={`${res.s.network}/${res.s.prefix}`} />
          <OutputRow label="Usable range" value={`${res.s.first} – ${res.s.last}`} />
          <OutputRow label="Broadcast" value={res.s.broadcast} />
          <OutputRow label="Subnet mask" value={res.s.mask} />
          <OutputRow label="Wildcard" value={res.s.wildcard} />
          <OutputRow label="Mask (binary)" value={res.s.binaryMask} />
          <OutputRow label="Addresses" value={`${res.s.total.toLocaleString()} total · ${res.s.usable.toLocaleString()} usable`} />
          <OutputRow label="Class / scope" value={`Class ${res.s.ipClass} · ${res.s.isPrivate ? 'private' : 'public'}`} />
        </Panel>
      )}
    </div>
  );
}
