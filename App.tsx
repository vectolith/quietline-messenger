import { useRef, useState } from 'react';
import type { MatrixClient, Room, MatrixEvent } from 'matrix-js-sdk';
import { login, createEncryptedDirectRoom, sendEncryptedMessage } from './matrixClient';

export default function App() {
  const [client, setClient] = useState<MatrixClient | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [rooms, setRooms] = useState<Room[]>([]);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [messages, setMessages] = useState<MatrixEvent[]>([]);
  const [draft, setDraft] = useState('');
  const [inviteTarget, setInviteTarget] = useState('');
  const clientRef = useRef<MatrixClient | null>(null);
  const activeRoomIdRef = useRef<string | null>(null);

  async function handleLogin() {
    setError('');
    try {
      const c = await login(username, password);
      clientRef.current = c;
      setClient(c);

      c.on('sync' as any, (state: string) => {
        if (state === 'PREPARED') {
          setRooms(c.getRooms());
        }
      });

      c.on('Room.timeline' as any, () => {
        setRooms([...c.getRooms()]);
        if (activeRoomIdRef.current) {
          const room = c.getRoom(activeRoomIdRef.current);
          if (room) setMessages([...room.getLiveTimeline().getEvents()]);
        }
      });
    } catch (e: any) {
      setError(e?.message ?? 'Login failed — check your homeserver URL and credentials.');
    }
  }

  function openRoom(roomId: string) {
    activeRoomIdRef.current = roomId;
    setActiveRoomId(roomId);
    const room = clientRef.current?.getRoom(roomId);
    setMessages(room ? [...room.getLiveTimeline().getEvents()] : []);
  }

  async function handleSend() {
    if (!activeRoomId || !draft.trim()) return;
    setError('');
    try {
      await sendEncryptedMessage(activeRoomId, draft.trim());
      setDraft('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Message could not be sent.');
    }
  }

  async function handleStartChat() {
    if (!inviteTarget.trim()) return;
    setError('');
    try {
      const roomId = await createEncryptedDirectRoom(inviteTarget.trim());
      setInviteTarget('');
      openRoom(roomId);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Encrypted chat could not be created.');
    }
  }

  if (!client) {
    return (
      <div style={{ maxWidth: 320, margin: '80px auto', fontFamily: 'sans-serif' }}>
        <h2>Quietline — sign in</h2>
        <p style={{ fontSize: 13, color: '#666' }}>
          Signs in against your Matrix homeserver. See homeserver/README.md
          to stand one up locally first.
        </p>
        <input aria-label="Matrix username" autoComplete="username" placeholder="username" value={username} onChange={e => setUsername(e.target.value)} style={{ display: 'block', width: '100%', marginBottom: 8 }} />
        <input aria-label="Matrix password" autoComplete="current-password" placeholder="password" type="password" value={password} onChange={e => setPassword(e.target.value)} style={{ display: 'block', width: '100%', marginBottom: 8 }} />
        <button onClick={handleLogin}>Sign in</button>
        {error && <p style={{ color: 'crimson' }}>{error}</p>}
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', height: '100vh', fontFamily: 'sans-serif' }}>
      <div style={{ width: 260, borderRight: '1px solid #ddd', padding: 12 }}>
        <div style={{ marginBottom: 12 }}>
          <input aria-label="Invite Matrix user ID" placeholder="@user:quietline.local" value={inviteTarget} onChange={e => setInviteTarget(e.target.value)} style={{ width: '100%' }} />
          <button onClick={handleStartChat} style={{ marginTop: 4 }}>Start encrypted chat</button>
        </div>
        <nav aria-label="Conversations">
          {rooms.map(r => (
            <button type="button" key={r.roomId} onClick={() => openRoom(r.roomId)} aria-current={r.roomId === activeRoomId ? 'page' : undefined} style={{ display: 'block', width: '100%', textAlign: 'left', padding: 8, cursor: 'pointer', background: r.roomId === activeRoomId ? '#eee' : 'transparent' }}>
              {r.name || r.roomId}
            </button>
          ))}
        </nav>
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {error && <p role="alert" style={{ color: 'crimson', padding: 8 }}>{error}</p>}
        <div aria-live="polite" aria-label="Messages" style={{ flex: 1, overflowY: 'auto', padding: 16 }}>
          {messages
            .filter(e => e.getType() === 'm.room.message')
            .map(e => (
              <div key={e.getId()} style={{ marginBottom: 8 }}>
                <b>{e.getSender()}:</b> {e.getContent().body}
              </div>
            ))}
        </div>
        {activeRoomId && (
          <div style={{ padding: 12, borderTop: '1px solid #ddd', display: 'flex', gap: 8 }}>
            <input
              style={{ flex: 1 }}
              value={draft}
              onChange={e => setDraft(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
              placeholder="Message"
            />
            <button onClick={handleSend}>Send</button>
          </div>
        )}
      </div>
    </div>
  );
}
