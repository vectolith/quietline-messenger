import { useCallback, useState } from 'react';
import type { MatrixClient, Room } from 'matrix-js-sdk';
import type { ChatRoom } from '../types/matrix';
import { roomToChatRoom } from '../store/chatStore';

export function useRooms() {
  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);

  const syncRooms = useCallback((matrixRooms: Room[]) => {
    if (!matrixRooms || matrixRooms.length === 0) {
      setRooms([]);
      setActiveRoomId(null);
      return;
    }

    const nextRooms = matrixRooms.map(roomToChatRoom);
    setRooms(nextRooms);

    if (!activeRoomId && nextRooms.length > 0) {
      setActiveRoomId(nextRooms[0].id);
    }
  }, [activeRoomId]);

  const selectRoom = useCallback((roomId: string) => {
    if (rooms.some((room) => room.id === roomId)) {
      setActiveRoomId(roomId);
    }
  }, [rooms]);

  const createEncryptedRoom = useCallback(async (client: MatrixClient, otherUserId: string) => {
    const { room_id } = await client.createRoom({
      is_direct: true,
      invite: [otherUserId],
      initial_state: [{ type: 'm.room.encryption', state_key: '', content: { algorithm: 'm.megolm.v1.aes-sha2' } }],
    });

    setActiveRoomId(room_id);
    return room_id;
  }, []);

  return { rooms, activeRoomId, syncRooms, selectRoom, createEncryptedRoom };
}
