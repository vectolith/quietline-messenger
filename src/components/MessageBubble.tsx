import type { ChatRoom, TrustState } from '../types/matrix';
import { TrustBadge } from './TrustBadge';

export function RoomDetailsPanel({ room, trust, onVerifyClick }: { room: ChatRoom | null; trust: TrustState | null; onVerifyClick?: () => void }) {
  if (!room) return <aside style={{ width: 300, borderLeft: '1px solid #ddd', background: '#fff', padding: 18 }}><h4 style={{ margin: '0 0 12px', color: '#999' }}>Room Details</h4><p style={{ color: '#999', fontSize: 13 }}>Select a room to view details.</p></aside>;

  return (
    <aside style={{ width: 300, borderLeft: '1px solid #ddd', background: '#fff', padding: 18, overflowY: 'auto' }}>
      <h4 style={{ margin: '0 0 16px' }}>Room Details</h4>
      <div style={{ marginBottom: 16 }}><div style={{ fontSize: 11, color: '#999', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5 }}>Security</div>{trust && <TrustBadge trust={trust} />}</div>
      {!trust?.verified && <div style={{ marginBottom: 16, padding: 12, background: '#fef3cd', border: '1px solid #ffc107', borderRadius: 6 }}><div style={{ fontSize: 13, marginBottom: 8 }}>Unverified device detected</div><button onClick={onVerifyClick} style={{ width: '100%', padding: '8px 12px', background: '#ffc107', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>Verify Now</button></div>}
      <div style={{ marginBottom: 16 }}><div style={{ fontSize: 11, color: '#999', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5 }}>Members ({room.members.length})</div>{room.members.map((member) => <div key={member} style={{ padding: '8px 0', fontSize: 12, borderBottom: '1px solid #f0f0f0', wordBreak: 'break-all' }}>{member}</div>)}</div>
      <div style={{ marginBottom: 16 }}><div style={{ fontSize: 11, color: '#999', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5 }}>Room ID</div><code style={{ display: 'block', fontSize: 11, background: '#f5f5f5', padding: 8, borderRadius: 4, wordBreak: 'break-all', color: '#666' }}>{room.id}</code></div>
    </aside>
  );
}
