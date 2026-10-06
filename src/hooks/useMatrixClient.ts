import type { MatrixEvent, Room } from 'matrix-js-sdk';
import type { ChatMessage } from '../types/matrix';
import { eventToChatMessage } from '../store/chatStore';

export function dedupeMessages(messages: ChatMessage[]): ChatMessage[] {
  const seen = new Set<string>();
  return messages.filter((msg) => {
    if (seen.has(msg.id)) return false;
    seen.add(msg.id);
    return true;
  });
}

export function sortMessages(messages: ChatMessage[]): ChatMessage[] {
  return [...messages].sort((a, b) => a.timestamp - b.timestamp);
}

export function getRoomTimeline(room: Room | null) {
  if (!room) return null;

  const events = room.getLiveTimeline().getEvents();
  const messages = events
    .filter((event) => event.getType() === 'm.room.message')
    .map((event) => eventToChatMessage(event));

  return {
    roomId: room.roomId,
    messages: sortMessages(dedupeMessages(messages)),
    lastEventId: events[events.length - 1]?.getId(),
  };
}
