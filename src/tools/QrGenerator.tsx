import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Panel, Segmented, TextArea, usePersisted } from '../components/ui';

type Kind = 'Text' | 'Wi-Fi';

function wifiString(ssid: string, pass: string, sec: string) {
  const esc = (s: string) => s.replace(/([\;,:"])/g, '\\$1');
  return `WIFI:T:${sec};S:${esc(ssid)};P:${esc(pass)};;`;
}

export default function QrGenerator() {
  const [kind, setKind] = usePersisted<Kind>('qr:kind', 'Text');
  const [text, setText] = usePersisted('qr:text', 'https://example.com');
  const [ssid, setSsid] = usePersisted('qr:ssid', '');
  const [pass, setPass] = useState('');
  const [sec, setSec] = usePersisted('qr:sec', 'WPA');
  const [size, setSize] = usePersisted('qr:size', 280);
  const [dataUrl, setDataUrl] = useState('');
  const [svg, setSvg] = useState('');
  const payload = kind === 'Text' ? text : ssid ? wifiString(ssid, pass, sec) : '';

  useEffect(() => {
    if (!payload) {
      setDataUrl('');
      setSvg('');
      return;
    }
    const opts = { width: size, margin: 2, errorCorrectionLevel: 'M' as const };
    QRCode.toDataURL(payload, opts).then(setDataUrl).catch(() => setDataUrl(''));
    QRCode.toString(payload, { ...opts, type: 'svg' }).then(setSvg).catch(() => setSvg(''));
  }, [payload, size]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_auto]">
      <div className="space-y-4">
        <Segmented value={kind} options={['Text', 'Wi-Fi'] as const} onChange={setKind} />
        {kind === 'Text' ? (
          <TextArea label="Text or URL" value={text} onChange={setText} rows={5} />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label">Network name (SSID)</label>
              <input className="input" value={ssid} onChange={(e) => setSsid(e.target.value)} />
            </div>
            <div>
              <label className="label">Password (not saved)</label>
              <input className="input" type="password" value={pass} onChange={(e) => setPass(e.target.value)} />
            </div>
            <div>
              <label className="label">Security</label>
              <Segmented value={sec} options={['WPA', 'WEP', 'nopass']} onChange={setSec} />
            </div>
          </div>
        )}
        <label className="flex items-center gap-3 text-sm">
          Size
          <input type="range" min={160} max={640} step={40} value={size} onChange={(e) => setSize(+e.target.value)} className="accent-[var(--color-accent-strong)]" />
          <span className="font-mono text-muted">{size}px</span>
        </label>
      </div>
      <Panel className="flex flex-col items-center gap-3 self-start">
        {dataUrl ? <img src={dataUrl} width={Math.min(size, 320)} height={Math.min(size, 320)} alt="QR code" className="rounded bg-white" /> : <div className="grid size-64 place-items-center text-sm text-muted">Nothing to encode</div>}
        <div className="flex gap-2">
          <a className={`btn ${!dataUrl ? 'pointer-events-none opacity-50' : ''}`} href={dataUrl} download="qr.png">PNG</a>
          <a className={`btn ${!svg ? 'pointer-events-none opacity-50' : ''}`} href={svg ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}` : undefined} download="qr.svg">SVG</a>
        </div>
      </Panel>
    </div>
  );
}
