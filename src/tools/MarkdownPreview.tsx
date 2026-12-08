import { useEffect, useState } from 'react';
import { CopyButton, Segmented, TextArea, usePersisted } from '../components/ui';

const SAMPLE = `# Release notes

Workbench now has **31 tools**. Everything still runs *in your browser*.

## New
- Cron parser with the next runs
- [x] JSON ↔ YAML ↔ CSV
- [ ] Your next idea

| Tool | Category |
| --- | --- |
| SQL formatter | Format |
| CIDR calculator | Network |

\`\`\`ts
const answer: number = 42;
\`\`\`

> Tip: press Ctrl K to search.
`;

const PREVIEW_CSS = `
  body{font:15px/1.65 Inter,system-ui,sans-serif;margin:0;padding:20px;color:#1f2328;background:#fff}
  body.dark{color:#e6e6e6;background:#1b1d22}
  h1,h2,h3{line-height:1.25;margin:1.2em 0 .5em} h1{font-size:1.8em;border-bottom:1px solid #8883;padding-bottom:.3em}
  h2{font-size:1.4em;border-bottom:1px solid #8883;padding-bottom:.3em} a{color:#1f9d74}
  code{font:13px 'JetBrains Mono',ui-monospace,monospace;background:#8882;padding:.15em .35em;border-radius:4px}
  pre{background:#8881;padding:12px 14px;border-radius:8px;overflow:auto} pre code{background:none;padding:0}
  blockquote{margin:0;padding:0 1em;border-left:4px solid #1f9d74;color:#888}
  table{border-collapse:collapse} th,td{border:1px solid #8884;padding:6px 12px} img{max-width:100%}
  li:has(>input){list-style:none;margin-left:-1.3em}`;

export default function MarkdownPreview() {
  const [input, setInput] = usePersisted('md:in', SAMPLE);
  const [view, setView] = usePersisted<'Preview' | 'HTML'>('md:view', 'Preview');
  const [html, setHtml] = useState('');
  useEffect(() => {
    let live = true;
    import('marked').then(({ marked }) => {
      const out = marked.parse(input, { gfm: true, breaks: false, async: false }) as string;
      if (live) setHtml(out);
    });
    return () => { live = false; };
  }, [input]);
  const dark = document.documentElement.classList.contains('dark');
  // Rendered in a sandboxed iframe with scripts disabled, so raw HTML in the markdown cannot run.
  const doc = `<!doctype html><html><head><meta charset="utf-8"><base target="_blank"><style>${PREVIEW_CSS}</style></head><body class="${dark ? 'dark' : ''}">${html}</body></html>`;
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <TextArea label="Markdown" value={input} onChange={setInput} rows={26} />
      <div className="flex min-w-0 flex-col">
        <div className="mb-1.5 flex h-7 items-center justify-between">
          <Segmented value={view} options={['Preview', 'HTML'] as const} onChange={setView} />
          <CopyButton value={html} label="Copy HTML" />
        </div>
        {view === 'Preview' ? (
          <iframe title="Markdown preview" sandbox="allow-popups" srcDoc={doc} className="min-h-[560px] w-full flex-1 rounded-lg border border-line bg-panel" />
        ) : (
          <textarea className="input min-h-[560px] flex-1 bg-app" readOnly value={html} />
        )}
      </div>
    </div>
  );
}
