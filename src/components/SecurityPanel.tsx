import type { ChatMessage, ChatRoom, TrustState } from '../types/matrix';
import { MessageComposer } from './MessageComposer';
import { MessageBubble } from './MessageBubble';
import { TrustBadge } from './TrustBadge';
import { ConnectionStatus } from './ConnectionStatus';
import type { SessionState } from '../types/matrix';

export function ChatPanelEnhanced({ room, messages, trust, session, onSendMessage }: {
  room: ChatRoom | null;
  messages: ChatMessage[];
  trust: TrustState | null;
  session: SessionState;
  onSendMessage: (text: string) => void;
}) {
  if (!room) {
    return <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#666' }}>Select a room to begin chatting.</div>;
  }

  const userId = session.userId ?? 'unknown';

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#fff' }}>
      <div style={{ padding: 16, borderBottom: '1px solid #ddd', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <strong style={{ fontSize: 16 }}>{room.name}</strong>
          <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}><ConnectionStatus session={session} /></div>
        </div>
        {trust && <TrustBadge trust={trust} />}
      </div>

      <div style={{ flex: 1, padding: 16, overflowY: 'auto', background: '#f8f9fb' }}>
        {messages.length === 0 ? <div style={{ color: '#666', textAlign: 'center', marginTop: 40 }}>No messages yet. Start the conversation.</div> : messages.map((message) => <MessageBubble key={message.id} message={message} isOwn={message.sender === userId} />)}
      </div>

      <MessageComposer onSend={onSendMessage} disabled={!room} />
    </div>
  );
}
