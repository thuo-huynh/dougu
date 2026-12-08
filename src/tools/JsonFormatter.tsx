import { useMemo } from 'react';
import { formatJson } from '../lib/json';
import { Checkbox, Segmented, TextArea, usePersisted } from '../components/ui';

const INDENTS = [
  { value: '2', label: '2 spaces' },
  { value: '4', label: '4 spaces' },
  { value: 'tab', label: 'Tab' },
  { value: 'min', label: 'Minify' },
];

export default function JsonFormatter() {
  const [input, setInput] = usePersisted('json:in', '{"name":"workbench","tools":["json","jwt"],"ok":true}');
  const [indent, setIndent] = usePersisted('json:indent', '2');
  const [sort, setSort] = usePersisted('json:sort', false);
  const res = useMemo(() => {
    const r = formatJson(input, indent === 'min' ? 'min' : indent === 'tab' ? 1 : Number(indent), sort);
    return r.ok && indent === 'tab' ? { ...r, output: r.output.replace(/^( +)/gm, (s) => '\t'.repeat(s.length)) } : r;
  }, [input, indent, sort]);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <Segmented value={indent} options={INDENTS} onChange={setIndent} />
        <Checkbox label="Sort keys" checked={sort} onChange={setSort} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <TextArea label="Input" value={input} onChange={setInput} rows={18} placeholder="Paste JSON…" error={res.ok ? null : res.error} />
        <TextArea label="Output" value={res.ok ? res.output : ''} readOnly rows={18} />
      </div>
    </div>
  );
}
