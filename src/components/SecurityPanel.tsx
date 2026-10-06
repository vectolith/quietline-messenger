import type { ChatRoom, TrustState } from '../types/matrix';

export function SecurityPanel({
  room,
  trust,
}: {
  room: ChatRoom | null;
  trust: TrustState | null;
}) {
  return (
    <aside
      style={{
        width: 260,
        borderLeft: '1px solid #ddd',
        background: '#fff',
        padding: 18,
      }}
    >
      <h4 style={{ margin: '0 0 12px' }}>Security</h4>

      {room ? (
        <>
          <div style={{ marginBottom: 12, fontSize: 13 }}>
            <strong>Room:</strong> {room.name}
          </div>
          <div style={{ marginBottom: 12, fontSize: 13 }}>
            <strong>Encrypted:</strong> {room.encrypted ? 'Yes' : 'No'}
          </div>
          <div style={{ marginBottom: 12, fontSize: 13 }}>
            <strong>Device verification:</strong> {trust?.verified ? 'Verified' : 'Unverified'}
          </div>
          <div style={{ fontSize: 13 }}>
            <strong>Members:</strong> {room.members.length}
          </div>
        </>
      ) : (
        <div style={{ color: '#666', fontSize: 13 }}>No room selected.</div>
      )}
    </aside>
  );
}
