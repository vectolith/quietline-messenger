import { useEffect, useState } from 'react';
import { SidebarEnhanced } from './src/components/SidebarEnhanced';
import { ChatPanelEnhanced } from './src/components/ChatPanelEnhanced';
import { RoomDetailsPanel } from './src/components/RoomDetailsPanel';
import { DeviceVerificationPanel } from './src/components/DeviceVerificationPanel';
import { useMatrixClientWithLifecycle } from './src/hooks/useMatrixClientWithLifecycle';
import { useMessagesWithDedup } from './src/hooks/useMessagesWithDedup';
import { useRooms } from './src/hooks/useRooms';
import { getRoomList } from './src/services/matrixClient';
import { getTrustStateForRoom } from './src/services/trustService';
import { checkForNewUnverifiedDevices } from './src/services/deviceTrustService';
import type { TrustPrompt } from './src/services/deviceTrustService';

export default function App() {
  const { client, session, login, logout, reconnect } = useMatrixClientWithLifecycle();
  const { rooms, activeRoomId, selectRoom, syncRooms, createEncryptedRoom } = useRooms();
  const { messages, syncMessages, sendMessage } = useMessagesWithDedup(activeRoomId);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [inviteTarget, setInviteTarget] = useState('');
  const [trustPrompt, setTrustPrompt] = useState<TrustPrompt | null>(null);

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
      if (state === 'PREPARED') refresh();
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

  useEffect(() => {
    const activeRoom = rooms.find((room) => room.id === activeRoomId);
    if (activeRoom && session.isLoggedIn && client) {
      const prompt = checkForNewUnverifiedDevices(client, activeRoom);
      setTrustPrompt(prompt);
    }
  }, [activeRoomId, rooms, client, session.isLoggedIn]);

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

    try {
      const roomId = await createEncryptedRoom(client, inviteTarget.trim());
      setInviteTarget('');
      if (roomId) selectRoom(roomId);
    } catch (error: any) {
      setLoginError(error?.message ?? 'Failed to create room.');
    }
  };

  if (!session.isLoggedIn) {
    return (
      <div style={{ maxWidth: 360, margin: '80px auto', fontFamily: 'sans-serif', padding: 24 }}>
        <h2 style={{ marginBottom: 8 }}>Quietline</h2>
        <p style={{ margin: '0 0 20px', color: '#666', fontSize: 13 }}>
          Secure messaging powered by Matrix end-to-end encryption.
        </p>

        <label style={{ display: 'block', marginBottom: 10 }}>
          <div style={{ fontSize: 12, marginBottom: 6, color: '#555' }}>Username</div>
          <input value={username} onChange={(event) => setUsername(event.target.value)} placeholder="username" style={{ width: '100%', padding: 10, boxSizing: 'border-box' }} />
        </label>

        <label style={{ display: 'block', marginBottom: 10 }}>
          <div style={{ fontSize: 12, marginBottom: 6, color: '#555' }}>Password</div>
          <input value={password} onChange={(event) => setPassword(event.target.value)} placeholder="password" type="password" style={{ width: '100%', padding: 10, boxSizing: 'border-box' }} />
        </label>

        <button onClick={handleLogin} style={{ width: '100%', padding: 12, fontWeight: 600, cursor: 'pointer' }}>Sign in</button>

        {loginError && <p style={{ marginTop: 12, color: 'crimson', fontSize: 13 }}>{loginError}</p>}
      </div>
    );
  }

  return (
    <>
      <div style={{ display: 'flex', height: '100vh', fontFamily: 'sans-serif', background: '#f6f7fb' }}>
        <SidebarEnhanced
          rooms={rooms}
          activeRoomId={activeRoomId}
          session={session}
          onSelectRoom={selectRoom}
          inviteTarget={inviteTarget}
          onInviteTargetChange={setInviteTarget}
          onCreateRoom={handleCreateRoom}
          onLogout={logout}
        />

        <ChatPanelEnhanced
          room={activeRoom}
          messages={messages}
          trust={trust}
          session={session}
          onSendMessage={(text) => {
            if (!client || !activeRoomId) return;
            sendMessage(activeRoomId, text, client).catch((error) => {
              console.error('Failed to send message:', error);
              setLoginError('Failed to send message. Please try again.');
            });
          }}
        />

        <RoomDetailsPanel room={activeRoom} trust={trust} onVerifyClick={() => {}} />
      </div>

      <DeviceVerificationPanel trustPrompt={trustPrompt} onDismiss={() => setTrustPrompt(null)} />
    </>
  );
}
