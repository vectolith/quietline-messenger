import { useEffect, useState } from 'react';
import { Sidebar } from './src/components/Sidebar';
import { ChatPanel } from './src/components/ChatPanel';
import { SecurityPanel } from './src/components/SecurityPanel';
import { useMatrixClient } from './src/hooks/useMatrixClient';
import { useMessages } from './src/hooks/useMessages';
import { useRooms } from './src/hooks/useRooms';
import { getRoomList } from './src/services/matrixClient';
import { getTrustStateForRoom } from './src/services/trustService';

export default function App() {
  const { client, session, login, logout } = useMatrixClient();
  const { rooms, activeRoomId, selectRoom, syncRooms, createEncryptedRoom } = useRooms();
  const { messages, syncMessages, sendMessage } = useMessages(activeRoomId);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [inviteTarget, setInviteTarget] = useState('');

  useEffect(() => {
    if (!client) return;

    const refresh = () => {
      const nextRooms = getRoomList(client);
      syncRooms(nextRooms);

      if (activeRoomId) {
        const room = client.getRoom(activeRoomId);
        if (room) {
          syncMessages(activeRoomId, room.getLiveTimeline().getEvents());
        }
      }
    };

    const onSync = (state: string) => {
      if (state === 'PREPARED') {
        refresh();
      }
    };

    const onTimeline = () => {
      refresh();
    };

    client.on('sync' as any, onSync);
    client.on('Room.timeline' as any, onTimeline);

    refresh();

    return () => {
      client.removeListener('sync' as any, onSync);
      client.removeListener('Room.timeline' as any, onTimeline);
    };
  }, [client, activeRoomId, syncMessages, syncRooms]);

  const activeRoom = rooms.find((room) => room.id === activeRoomId) ?? null;
  const trust = activeRoom ? getTrustStateForRoom(activeRoom) : null;

  const handleLogin = async () => {
    setLoginError('');
    try {
      await login(username, password);
    } catch (error: any) {
      setLoginError(error?.message ?? 'Unable to sign in.');
    }
  };

  const handleCreateRoom = async () => {
    if (!client || !inviteTarget.trim()) return;

    const roomId = await createEncryptedRoom(client, inviteTarget.trim());
    setInviteTarget('');

    if (roomId) {
      selectRoom(roomId);
    }
  };

  if (!session.isLoggedIn) {
    return (
      <div
        style={{
          maxWidth: 360,
          margin: '80px auto',
          fontFamily: 'sans-serif',
          padding: 24,
        }}
      >
        <h2 style={{ marginBottom: 8 }}>Quietline</h2>
        <p style={{ margin: '0 0 20px', color: '#666', fontSize: 13 }}>
          Secure messaging powered by Matrix end-to-end encryption.
        </p>

        <label style={{ display: 'block', marginBottom: 10 }}>
          <div style={{ fontSize: 12, marginBottom: 6, color: '#555' }}>Username</div>
          <input
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="username"
            style={{ width: '100%', padding: 10, boxSizing: 'border-box' }}
          />
        </label>

        <label style={{ display: 'block', marginBottom: 10 }}>
          <div style={{ fontSize: 12, marginBottom: 6, color: '#555' }}>Password</div>
          <input
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="password"
            type="password"
            style={{ width: '100%', padding: 10, boxSizing: 'border-box' }}
          />
        </label>

        <button
          onClick={handleLogin}
          style={{ width: '100%', padding: 12, fontWeight: 600, cursor: 'pointer' }}
        >
          Sign in
        </button>

        {loginError && (
          <p style={{ marginTop: 12, color: 'crimson', fontSize: 13 }}>{loginError}</p>
        )}
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'flex',
        height: '100vh',
        fontFamily: 'sans-serif',
        background: '#f6f7fb',
      }}
    >
      <Sidebar
        rooms={rooms}
        activeRoomId={activeRoomId}
        onSelectRoom={selectRoom}
        inviteTarget={inviteTarget}
        onInviteTargetChange={setInviteTarget}
        onCreateRoom={handleCreateRoom}
        onLogout={logout}
      />

      <ChatPanel
        room={activeRoom}
        messages={messages}
        trust={trust}
        onSendMessage={(text) => {
          if (!client || !activeRoomId) return;
          sendMessage(activeRoomId, text, client);
        }}
      />

      <SecurityPanel room={activeRoom} trust={trust} />
    </div>
  );
}
