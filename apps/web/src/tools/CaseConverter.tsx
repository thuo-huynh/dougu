import { caseConverters } from '../lib/text';
import { OutputRow, Panel, TextArea, usePersisted } from '../components/ui';

export default function CaseConverter() {
  const [input, setInput] = usePersisted('case:in', 'user account settings');
  return (
    <div className="space-y-4">
      <TextArea label="Text" value={input} onChange={setInput} rows={4} />
      <Panel>
        {Object.entries(caseConverters).map(([name, fn]) => (
          <OutputRow key={name} label={name} value={fn(input)} />
        ))}
      </Panel>
    </div>
  );
}
