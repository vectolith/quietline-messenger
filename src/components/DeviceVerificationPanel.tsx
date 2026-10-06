import type { SessionState } from '../types/matrix';

export function ConnectionStatus({ session }: { session: SessionState }) {
  let color = '#999';
  let text = 'Disconnected';
  let icon = '●';

  if (session.connectionStatus === 'connected') { color = '#067647'; text = 'Connected'; }
  else if (session.connectionStatus === 'syncing') { color = '#b54708'; text = 'Syncing...'; icon = '◐'; }
  else if (session.connectionStatus === 'error') { color = '#b42318'; text = 'Connection error'; }

  return <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color }}>{<span>{icon}</span>}<span>{text}</span></div>;
}
