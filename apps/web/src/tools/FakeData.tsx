import { useCallback, useEffect, useState } from 'react';
import { FAKE_FIELDS, fakePerson, loremParagraphs, loremSentence, loremWords, type FakeField, type FakeLocale } from '../lib/fake';
import { objectsToCsv } from '../lib/csv';
import { Checkbox, Segmented, TextArea, usePersisted } from '../components/ui';

export default function FakeData() {
  const [mode, setMode] = usePersisted<'Lorem ipsum' | 'Fake records'>('fake:mode', 'Lorem ipsum');
  const [unit, setUnit] = usePersisted<'paragraphs' | 'sentences' | 'words'>('fake:unit', 'paragraphs');
  const [count, setCount] = usePersisted('fake:n', 3);
  const [classic, setClassic] = usePersisted('fake:classic', true);
  const [locale, setLocale] = usePersisted<FakeLocale>('fake:locale', 'vi');
  const [fields, setFields] = usePersisted<FakeField[]>('fake:fields', ['id', 'name', 'email', 'phone', 'address']);
  const [fmt, setFmt] = usePersisted<'JSON' | 'CSV'>('fake:fmt', 'JSON');
  const make = useCallback(() => {
    const n = Math.max(1, Math.min(500, count));
    if (mode === 'Lorem ipsum') {
      if (unit === 'paragraphs') return loremParagraphs(n, classic);
      if (unit === 'sentences') return Array.from({ length: n }, loremSentence).join(' ');
      return loremWords(n, classic);
    }
    const rows = Array.from({ length: n }, () => fakePerson(locale, fields));
    return fmt === 'JSON' ? JSON.stringify(rows, null, 2) : objectsToCsv(rows);
  }, [mode, unit, count, classic, locale, fields, fmt]);
  const [out, setOut] = useState('');
  useEffect(() => setOut(make()), [make]);
  return (
    <div className="space-y-4">
      <Segmented value={mode} options={['Lorem ipsum', 'Fake records'] as const} onChange={setMode} />
      <div className="flex flex-wrap items-center gap-4">
        <input type="number" min={1} max={500} className="input !w-24" value={count} onChange={(e) => setCount(+e.target.value || 1)} aria-label="How many" />
        {mode === 'Lorem ipsum' ? (
          <>
            <Segmented value={unit} options={['paragraphs', 'sentences', 'words'] as const} onChange={setUnit} />
            <Checkbox label='Start with "Lorem ipsum…"' checked={classic} onChange={setClassic} />
          </>
        ) : (
          <>
            <Segmented value={locale} options={[{ value: 'vi', label: 'Vietnamese' }, { value: 'en', label: 'English' }]} onChange={setLocale} />
            <Segmented value={fmt} options={['JSON', 'CSV'] as const} onChange={setFmt} />
          </>
        )}
        <button className="btn-primary" onClick={() => setOut(make())}>Regenerate</button>
      </div>
      {mode === 'Fake records' && (
        <div className="flex flex-wrap gap-4">
          {FAKE_FIELDS.map((f) => (
            <Checkbox key={f} label={f} checked={fields.includes(f)} onChange={(on) => setFields(on ? FAKE_FIELDS.filter((x) => x === f || fields.includes(x)) : fields.filter((x) => x !== f))} />
          ))}
        </div>
      )}
      <TextArea label="Output" value={out} readOnly rows={18} />
      {mode === 'Fake records' && <p className="text-sm text-muted">Made-up data for testing. Emails use reserved example domains.</p>}
    </div>
  );
}
