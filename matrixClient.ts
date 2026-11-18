import * as sdk from 'matrix-js-sdk';
import type { MatrixClient } from 'matrix-js-sdk';

// Configure a real homeserver at build time. Never silently target localhost
// in a deployed public build.
export const HOMESERVER_URL = import.meta.env.VITE_HOMESERVER_URL ?? '';

let client: MatrixClient | null = null;

function validateHomeserverUrl(value: string): string {
  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error('Homeserver is not configured. Set VITE_HOMESERVER_URL to your Matrix homeserver.');
  }

  const localDevelopmentHost = parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1' || parsed.hostname === '[::1]';
  if (parsed.username || parsed.password || parsed.search || parsed.hash) {
    throw new Error('Homeserver URL must not contain credentials, query parameters, or fragments.');
  }
  if (parsed.protocol !== 'https:' && !(import.meta.env.DEV && localDevelopmentHost && parsed.protocol === 'http:')) {
    throw new Error('Homeserver must use HTTPS. HTTP is permitted only for localhost development.');
  }
  return parsed.toString().replace(/\/$/, '');
}

/** Authenticate to the configured Matrix homeserver and initialize E2EE. */
export async function login(username: string, password: string): Promise<MatrixClient> {
  if (!username.trim() || !password) {
    throw new Error('Enter both your Matrix username and password.');
  }
  const baseUrl = validateHomeserverUrl(HOMESERVER_URL);
  const loginClient = sdk.createClient({ baseUrl });

  const res = await loginClient.login('m.login.password', {
    user: username.trim(),
    password,
  });

  const authenticatedClient = sdk.createClient({
    baseUrl,
    userId: res.user_id,
    accessToken: res.access_token,
    deviceId: res.device_id,
  });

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
  await getClient().sendTextMessage(roomId, text.trim());
}

/** Creates a direct-message room with encryption enabled at creation. */
export async function createEncryptedDirectRoom(otherUserId: string) {
  if (!/^@[^\\s:]+:[^\\s:]+$/.test(otherUserId.trim())) {
    throw new Error('Enter a valid Matrix user ID, for example @alice:example.org.');
  }
  const { room_id } = await getClient().createRoom({
    is_direct: true,
    invite: [otherUserId.trim()],
    initial_state: [{
      type: 'm.room.encryption',
      state_key: '',
      content: { algorithm: 'm.megolm.v1.aes-sha2' },
    }],
  });
  return room_id;
}
