import type { ChatRoom } from '../types/matrix';

export function Sidebar({
  rooms,
  activeRoomId,
  onSelectRoom,
  inviteTarget,
  onInviteTargetChange,
  onCreateRoom,
  onLogout,
}: {
  rooms: ChatRoom[];
  activeRoomId: string | null;
  onSelectRoom: (roomId: string) => void;
  inviteTarget: string;
  onInviteTargetChange: (value: string) => void;
  onCreateRoom: () => void;
  onLogout: () => void;
}) {
  return (
    <aside
      style={{
        width: 290,
        borderRight: '1px solid #ddd',
        background: '#fff',
        padding: 14,
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 12,
        }}
      >
        <strong>Chats</strong>
        <button onClick={onLogout} style={{ fontSize: 12, padding: '6px 8px' }}>
          Logout
        </button>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <input
          value={inviteTarget}
          onChange={(event) => onInviteTargetChange(event.target.value)}
          placeholder="@user:example.org"
          style={{ flex: 1, padding: 8 }}
        />
        <button onClick={onCreateRoom} style={{ padding: '8px 10px' }}>
          New
        </button>
      </div>

      {rooms.map((room) => (
        <div
          key={room.id}
          onClick={() => onSelectRoom(room.id)}
          style={{
            padding: '10px 8px',
            borderRadius: 8,
            marginBottom: 6,
            cursor: 'pointer',
            background: activeRoomId === room.id ? '#eef3ff' : 'transparent',
            border: activeRoomId === room.id ? '1px solid #d9e6ff' : '1px solid transparent',
          }}
        >
          <div style={{ fontWeight: 600 }}>{room.name}</div>
          <div style={{ fontSize: 12, color: '#666' }}>
            {room.encrypted ? 'Encrypted room' : 'Unencrypted room'}
          </div>
        </div>
      ))}
    </aside>
  );
}
