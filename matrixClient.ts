import * as sdk from 'matrix-js-sdk';
import type { MatrixClient } from 'matrix-js-sdk';
import { sendOnlyToSupportedEncryptedRoom } from './encryptionPolicy';
import { validateHomeserverUrl } from './homeserverConfig';

export const HOMESERVER_URL = import.meta.env.VITE_HOMESERVER_URL ?? '';
let client: MatrixClient | null = null;

export async function login(username: string, password: string): Promise<MatrixClient> {
  if (!username.trim() || !password) throw new Error('Enter both your Matrix username and password.');
  const baseUrl = validateHomeserverUrl(HOMESERVER_URL, import.meta.env.DEV);
  const loginClient = sdk.createClient({ baseUrl });
  const res = await loginClient.login('m.login.password', { user: username.trim(), password });
  const authenticatedClient = sdk.createClient({ baseUrl, userId: res.user_id, accessToken: res.access_token, deviceId: res.device_id });
  try {
    await authenticatedClient.initRustCrypto();
    await authenticatedClient.startClient({ initialSyncLimit: 20 });
    client = authenticatedClient;
    return authenticatedClient;
  } catch (error) {
    authenticatedClient.stopClient();
    throw error;
  }
}

export function getClient(): MatrixClient {
  if (!client) throw new Error('Not logged in yet — call login() first.');
  return client;
}

export async function sendEncryptedMessage(roomId: string, text: string) {
  if (!roomId || !text.trim()) throw new Error('A room and non-empty message are required.');
  const authenticatedClient = getClient();
  const room = authenticatedClient.getRoom(roomId);
  await sendOnlyToSupportedEncryptedRoom(room, () => authenticatedClient.sendTextMessage(roomId, text.trim()));
}

export async function createEncryptedDirectRoom(otherUserId: string) {
  const normalizedUserId = otherUserId.trim();
  if (!/^@[^\s:]+:[^\s:]+$/.test(normalizedUserId)) {
    throw new Error('Enter a valid Matrix user ID, for example @alice:example.org.');
  }
  const { room_id } = await getClient().createRoom({
    is_direct: true,
    invite: [normalizedUserId],
    initial_state: [{ type: 'm.room.encryption', state_key: '', content: { algorithm: 'm.megolm.v1.aes-sha2' } }],
  });
  return room_id;
}
