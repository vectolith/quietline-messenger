import type { ChatMessage } from '../types/matrix';

export function MessageBubble({ message, isOwn }: { message: ChatMessage; isOwn: boolean }) {
  const formatTime = (timestamp: number) => new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div style={{ display: 'flex', justifyContent: isOwn ? 'flex-end' : 'flex-start', marginBottom: 12 }}>
      <div style={{ maxWidth: '70%', padding: '10px 14px', borderRadius: 12, background: isOwn ? '#0052cc' : '#e8e8e8', color: isOwn ? '#fff' : '#000', wordWrap: 'break-word' }}>
        {!isOwn && <div style={{ fontSize: 11, marginBottom: 4, opacity: 0.7, fontWeight: 600 }}>{message.sender}</div>}
        <div style={{ fontSize: 14, lineHeight: 1.4 }}>{message.content}</div>
        <div style={{ fontSize: 11, marginTop: 6, opacity: 0.6, display: 'flex', alignItems: 'center', gap: 4 }}>
          <span>{formatTime(message.timestamp)}</span>
          {message.status === 'sending' && <span>↻</span>}
          {message.status === 'failed' && <span>✕</span>}
          {message.status === 'sent' && message.encrypted && <span>🔒</span>}
        </div>
      </div>
    </div>
  );
}
