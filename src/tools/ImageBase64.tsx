import { useEffect, useState } from 'react';
import { CopyButton, Panel, Segmented, usePersisted } from '../components/ui';

interface Img { name: string; type: string; size: number; dataUrl: string; width: number; height: number }

const kb = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(2)} MB` : `${(n / 1024).toFixed(1)} KB`);
const dataUrlBytes = (u: string) => Math.floor((u.length - u.indexOf(',') - 1) * 0.75);

function readFile(f: File): Promise<Img> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onerror = () => reject(r.error);
    r.onload = () => {
      const img = new Image();
      img.onload = () => resolve({ name: f.name, type: f.type, size: f.size, dataUrl: r.result as string, width: img.naturalWidth, height: img.naturalHeight });
      img.onerror = () => reject(new Error('That file is not an image the browser can read.'));
      img.src = r.result as string;
    };
    r.readAsDataURL(f);
  });
}

function compress(src: Img, format: string, quality: number, maxW: number): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = maxW > 0 && img.naturalWidth > maxW ? maxW / img.naturalWidth : 1;
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * scale);
      c.height = Math.round(img.naturalHeight * scale);
      const ctx = c.getContext('2d')!;
      if (format === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); }
      ctx.drawImage(img, 0, 0, c.width, c.height);
      resolve(c.toDataURL(format, quality / 100));
    };
    img.src = src.dataUrl;
  });
}

export default function ImageBase64() {
  const [img, setImg] = useState<Img | null>(null);
  const [err, setErr] = useState('');
  const [drag, setDrag] = useState(false);
  const [format, setFormat] = usePersisted('img:fmt', 'original');
  const [quality, setQuality] = usePersisted('img:q', 80);
  const [maxW, setMaxW] = usePersisted('img:maxw', 0);
  const [out, setOut] = useState('');
  const [as, setAs] = usePersisted<'Data URI' | 'Base64' | 'CSS' | 'HTML'>('img:as', 'Data URI');

  const load = (f?: File | null) => {
    if (!f) return;
    setErr('');
    readFile(f).then(setImg).catch((e: Error) => { setImg(null); setErr(e.message); });
  };
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => load([...(e.clipboardData?.files ?? [])].find((f) => f.type.startsWith('image/')));
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, []);
  useEffect(() => {
    if (!img) { setOut(''); return; }
    if (format === 'original' && !maxW) { setOut(img.dataUrl); return; }
    compress(img, format === 'original' ? (img.type === 'image/png' ? 'image/png' : 'image/jpeg') : format, quality, maxW).then(setOut);
  }, [img, format, quality, maxW]);

  const b64 = out.slice(out.indexOf(',') + 1);
  const text = as === 'Data URI' ? out : as === 'Base64' ? b64 : as === 'CSS' ? `background-image: url("${out}");` : `<img src="${out}" alt="" />`;
  const outBytes = out ? dataUrlBytes(out) : 0;

  return (
    <div className="space-y-4">
      <label
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); load(e.dataTransfer.files[0]); }}
        className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed p-8 text-center transition ${drag ? 'border-accent bg-accent/10' : 'border-line bg-panel hover:border-accent'}`}
      >
        <span className="font-medium">Drop an image, click to choose, or paste</span>
        <span className="text-sm text-muted">PNG, JPEG, WebP, GIF, SVG. It never leaves your browser.</span>
        <input type="file" accept="image/*" className="hidden" onChange={(e) => load(e.target.files?.[0])} />
      </label>
      {err && <p className="text-sm text-red-500">{err}</p>}
      {img && (
        <>
          <div className="flex flex-wrap items-center gap-4">
            <select className="input !w-auto" value={format} onChange={(e) => setFormat(e.target.value)}>
              <option value="original">Keep format</option><option value="image/webp">WebP</option><option value="image/jpeg">JPEG</option><option value="image/png">PNG</option>
            </select>
            {format !== 'image/png' && format !== 'original' && (
              <label className="flex items-center gap-2 text-sm">Quality <input type="range" min={10} max={100} value={quality} onChange={(e) => setQuality(+e.target.value)} className="accent-[var(--color-accent-strong)]" /><span className="w-8 font-mono">{quality}</span></label>
            )}
            <label className="flex items-center gap-2 text-sm">Max width <input type="number" min={0} step={50} className="input !w-24 !py-1" value={maxW || ''} placeholder="none" onChange={(e) => setMaxW(+e.target.value || 0)} />px</label>
          </div>
          <div className="grid gap-4 md:grid-cols-[240px_1fr]">
            <Panel className="flex flex-col items-center gap-2">
              {out && <img src={out} alt={img.name} className="max-h-52 max-w-full rounded" />}
              <p className="text-center text-xs text-muted">{img.name}<br />{img.width}×{img.height} · {kb(img.size)} → <span className={outBytes < img.size ? 'text-accent-strong dark:text-accent' : ''}>{kb(outBytes)}</span> decoded<br />{kb(text.length)} as text</p>
            </Panel>
            <div className="flex min-w-0 flex-col">
              <div className="mb-1.5 flex h-7 items-center justify-between">
                <Segmented value={as} options={['Data URI', 'Base64', 'CSS', 'HTML'] as const} onChange={setAs} />
                <div className="flex gap-1.5">
                  <a className="btn !px-2 !py-1 text-xs" href={out} download={img.name.replace(/\.\w+$/, '') + '.' + (out.match(/^data:image\/(\w+)/)?.[1] ?? 'img').replace('jpeg', 'jpg').replace('svg+xml', 'svg')}>Download</a>
                  <CopyButton value={text} />
                </div>
              </div>
              <textarea className="input min-h-52 flex-1 resize-y bg-app text-xs break-all" readOnly value={text.length > 200000 ? text.slice(0, 200000) + '… (truncated in view, Copy gets all of it)' : text} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
