import * as sdk from 'matrix-js-sdk';
import type { MatrixClient } from 'matrix-js-sdk';

// Point this at your own homeserver (see README.md for local development).
export const HOMESERVER_URL = import.meta.env.VITE_HOMESERVER_URL ?? 'http://localhost:8008';

let client: MatrixClient | null = null;

/**
 * Logs in with a username/password against the homeserver and starts the
 * client, including its crypto layer. This is real Matrix encryption
 * (the Rust `matrix-sdk-crypto` implementation via WASM) — not anything
 * custom. It handles key generation, device verification primitives, and
 * the Megolm/Olm ratchets internally.
 */
export async function login(username: string, password: string): Promise<MatrixClient> {
  const loginClient = sdk.createClient({ baseUrl: HOMESERVER_URL });

  const res = await loginClient.login('m.login.password', {
    user: username,
    password,
  });

  client = sdk.createClient({
    baseUrl: HOMESERVER_URL,
    userId: res.user_id,
    accessToken: res.access_token,
    deviceId: res.device_id,
  });

  // Initializes the crypto layer — generates/loads this device's keys.
  // Without this, the client cannot send or receive encrypted messages.
  await client.initRustCrypto();

  await client.startClient({ initialSyncLimit: 20 });

  return client;
}

export function getClient(): MatrixClient {
  if (!client) throw new Error('Not logged in yet — call login() first.');
  return client;
}

export async function sendEncryptedMessage(roomId: string, text: string) {
  const c = getClient();
  const room = c.getRoom(roomId);
  if (!room) {
    throw new Error('Cannot send securely: the selected room is not available.');
  }

  const encryptionEvent = room.currentState.getStateEvents('m.room.encryption', '');
  if (encryptionEvent?.getContent().algorithm !== 'm.megolm.v1.aes-sha2') {
    throw new Error('Message not sent: this room is not verified as end-to-end encrypted.');
  }

  await c.sendTextMessage(roomId, text);
}

/**
 * Creates a new direct-message room with encryption turned on from the start.
 * Encryption is enabled at room creation, not toggled on after messages exist.
 */
export async function createEncryptedDirectRoom(otherUserId: string) {
  const c = getClient();
  const { room_id } = await c.createRoom({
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
