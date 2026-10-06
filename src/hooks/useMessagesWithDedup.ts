import { useCallback, useState } from 'react';
import type { MatrixClient, MatrixEvent } from 'matrix-js-sdk';
import type { ChatMessage } from '../types/matrix';
import { eventToChatMessage } from '../store/chatStore';
import { dedupeMessages, sortMessages } from '../services/roomLifecycleService';

export function useMessages(activeRoomId: string | null) {
  const [messagesByRoom, setMessagesByRoom] = useState<Record<string, ChatMessage[]>>({});

  const syncMessages = useCallback((roomId: string, events: MatrixEvent[]) => {
    const next = events
      .filter((event) => event.getType() === 'm.room.message')
      .map((event) => eventToChatMessage(event));

    const deduped = dedupeMessages(next);
    const sorted = sortMessages(deduped);

    setMessagesByRoom((prev) => ({
      ...prev,
      [roomId]: sorted,
    }));
  }, []);

  const sendMessage = useCallback(async (roomId: string, text: string, client: MatrixClient) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const optimistic: ChatMessage = {
      id: `local-${Date.now()}`,
      sender: client.getUserId() ?? 'me',
      content: trimmed,
      timestamp: Date.now(),
      status: 'sending',
      encrypted: true,
    };

    setMessagesByRoom((prev) => ({ ...prev, [roomId]: [...(prev[roomId] ?? []), optimistic] }));

    try {
      await client.sendTextMessage(roomId, trimmed);
      setMessagesByRoom((prev) => ({
        ...prev,
        [roomId]: (prev[roomId] ?? []).map((message) => message.id === optimistic.id ? { ...message, status: 'sent' } : message),
      }));
    } catch (error) {
      setMessagesByRoom((prev) => ({
        ...prev,
        [roomId]: (prev[roomId] ?? []).map((message) => message.id === optimistic.id ? { ...message, status: 'failed' } : message),
      }));
      throw error;
    }
  }, []);

  return { messages: activeRoomId ? messagesByRoom[activeRoomId] ?? [] : [], syncMessages, sendMessage };
}
