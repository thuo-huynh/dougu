import { useMemo } from 'react';
import { parseUserAgent } from '../lib/network';
import { OutputRow, Panel, TextArea, usePersisted } from '../components/ui';

export default function UserAgent() {
  const [ua, setUa] = usePersisted('ua:in', navigator.userAgent);
  const info = useMemo(() => parseUserAgent(ua), [ua]);
  return (
    <div className="space-y-4">
      <TextArea label="User-agent string" value={ua} onChange={setUa} rows={4} actions={<button className="btn !px-2 !py-1 text-xs" onClick={() => setUa(navigator.userAgent)}>Use mine</button>} />
      <Panel>
        <OutputRow label="Browser" value={info.browser} />
        <OutputRow label="Engine" value={info.engine} />
        <OutputRow label="OS" value={info.os} />
        <OutputRow label="Device" value={info.device} />
        <OutputRow label="Bot / headless" value={info.bot ? 'Yes' : 'No'} />
      </Panel>
      <p className="text-sm text-muted">Pattern-based, covers common browsers. Browsers are freezing UA details, so versions and OS can be approximate.</p>
    </div>
  );
}
