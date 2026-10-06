import type { ChatMessage, ChatRoom, TrustState } from '../types/matrix';
import { MessageComposer } from './MessageComposer';
import { TrustBadge } from './TrustBadge';

export function ChatPanel({
  room,
  messages,
  trust,
  onSendMessage,
}: {
  room: ChatRoom | null;
  messages: ChatMessage[];
  trust: TrustState | null;
  onSendMessage: (text: string) => void;
}) {
  if (!room) {
    return (
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#666',
        }}
      >
        Select a room to begin chatting.
      </div>
    );
  }

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#fff' }}>
      <div
        style={{
          padding: 16,
          borderBottom: '1px solid #ddd',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <strong>{room.name}</strong>
        {trust && <TrustBadge trust={trust} />}
      </div>

      <div
        style={{
          flex: 1,
          padding: 16,
          overflowY: 'auto',
          background: '#f8f9fb',
        }}
      >
        {messages.length === 0 ? (
          <div style={{ color: '#666' }}>No messages yet. Start the conversation.</div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              style={{
                marginBottom: 10,
                padding: 10,
                borderRadius: 10,
                background: '#fff',
                border: '1px solid #edf0f5',
              }}
            >
              <div style={{ fontSize: 12, color: '#666', marginBottom: 4 }}>{message.sender}</div>
              <div style={{ fontSize: 14 }}>{message.content}</div>
              <div style={{ fontSize: 11, color: '#999', marginTop: 6 }}>
                {new Date(message.timestamp).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
                {message.status !== 'sent' && ` • ${message.status}`}
              </div>
            </div>
          ))
        )}
      </div>

      <MessageComposer onSend={onSendMessage} disabled={!room} />
    </div>
  );
}
