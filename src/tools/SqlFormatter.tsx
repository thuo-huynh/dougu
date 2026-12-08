import { useEffect, useState } from 'react';
import { Segmented, TextArea, usePersisted } from '../components/ui';

const DIALECTS = [
  { value: 'sql', label: 'Standard' }, { value: 'postgresql', label: 'PostgreSQL' }, { value: 'mysql', label: 'MySQL' },
  { value: 'sqlite', label: 'SQLite' }, { value: 'tsql', label: 'SQL Server' }, { value: 'bigquery', label: 'BigQuery' },
] as const;
type Dialect = (typeof DIALECTS)[number]['value'];

export default function SqlFormatter() {
  const [input, setInput] = usePersisted('sql:in', "select u.id, u.name, count(o.id) as orders from users u left join orders o on o.user_id = u.id where u.created_at > '2026-01-01' and u.active = true group by u.id, u.name having count(o.id) > 3 order by orders desc limit 20;");
  const [dialect, setDialect] = usePersisted<Dialect>('sql:dialect', 'postgresql');
  const [kwCase, setKwCase] = usePersisted<'upper' | 'lower' | 'preserve'>('sql:case', 'upper');
  const [indent, setIndent] = usePersisted('sql:indent', '2');
  const [out, setOut] = useState({ text: '', err: '' });
  useEffect(() => {
    let live = true;
    if (!input.trim()) { setOut({ text: '', err: '' }); return; }
    import('sql-formatter').then(({ format }) => {
      if (!live) return;
      try {
        setOut({ text: format(input, { language: dialect, keywordCase: kwCase, tabWidth: Number(indent) }), err: '' });
      } catch (e) {
        setOut({ text: '', err: (e as Error).message.split('\n')[0] });
      }
    });
    return () => { live = false; };
  }, [input, dialect, kwCase, indent]);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <select className="input !w-auto" value={dialect} onChange={(e) => setDialect(e.target.value as Dialect)}>
          {DIALECTS.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
        </select>
        <Segmented value={kwCase} options={[{ value: 'upper', label: 'UPPER' }, { value: 'lower', label: 'lower' }, { value: 'preserve', label: 'Keep' }]} onChange={setKwCase} />
        <Segmented value={indent} options={[{ value: '2', label: '2 spaces' }, { value: '4', label: '4 spaces' }]} onChange={setIndent} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <TextArea label="SQL" value={input} onChange={setInput} rows={18} error={out.err || null} />
        <TextArea label="Formatted" value={out.text} readOnly rows={18} />
      </div>
    </div>
  );
}
