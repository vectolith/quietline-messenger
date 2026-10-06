import type { MatrixEvent, Room } from 'matrix-js-sdk';
import type { ChatMessage, ChatRoom } from '../types/matrix';

export function eventToChatMessage(event: MatrixEvent): ChatMessage {
  return {
    id: event.getId() ?? `${event.getRoomId()}-${event.getTs()}`,
    sender: event.getSender() ?? 'unknown',
    content: event.getContent()?.body ?? '',
    timestamp: event.getTs(),
    status: 'sent',
    encrypted: true,
  };
}

export function roomToChatRoom(room: Room): ChatRoom {
  const members = room.getJoinedMembers().map((member) => member.userId);

  return {
    id: room.roomId,
    name: room.name || room.roomId,
    encrypted: true,
    members,
    unreadCount: 0,
    trustStatus: {
      encrypted: true,
      verified: true,
      deviceStatus: 'verified',
    },
    verificationStatus: {
      state: 'verified',
      unverifiedDevices: [],
      prompt: false,
    },
  };
}
