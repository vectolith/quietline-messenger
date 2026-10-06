import * as sdk from 'matrix-js-sdk';
import type { MatrixClient, MatrixEvent, Room } from 'matrix-js-sdk';

export const HOMESERVER_URL = import.meta.env.VITE_HOMESERVER_URL ?? 'http://localhost:8008';

export async function login(username: string, password: string): Promise<MatrixClient> {
  const loginClient = sdk.createClient({ baseUrl: HOMESERVER_URL });

  const res = await loginClient.login('m.login.password', {
    user: username,
    password,
  });

  const client = sdk.createClient({
    baseUrl: HOMESERVER_URL,
    userId: res.user_id,
    accessToken: res.access_token,
    deviceId: res.device_id,
  });

  await client.initRustCrypto();
  await client.startClient({ initialSyncLimit: 20 });

  return client;
}

export async function sendEncryptedMessage(client: MatrixClient, roomId: string, text: string) {
  await client.sendTextMessage(roomId, text.trim());
}

export async function createEncryptedDirectRoom(client: MatrixClient, otherUserId: string): Promise<string> {
  const { room_id } = await client.createRoom({
    is_direct: true,
    invite: [otherUserId],
    initial_state: [
      {
        type: 'm.room.encryption',
        state_key: '',
        content: { algorithm: 'm.megolm.v1.aes-sha2' },
      },
    ],
  });

  return room_id;
}

export function getRoomList(client: MatrixClient): Room[] {
  return client.getRooms();
}

export function getRoomMessages(client: MatrixClient, roomId: string): MatrixEvent[] {
  const room = client.getRoom(roomId);
  if (!room) return [];

  return room
    .getLiveTimeline()
    .getEvents()
    .filter((event) => event.getType() === 'm.room.message');
}

export function getRoomById(client: MatrixClient, roomId: string): Room | null {
  return client.getRoom(roomId) ?? null;
}
