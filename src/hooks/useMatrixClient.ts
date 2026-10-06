import { useCallback, useState } from 'react';
import type { MatrixClient } from 'matrix-js-sdk';
import type { SessionState } from '../types/matrix';
import { login as loginMatrixUser } from '../services/matrixClient';

export function useMatrixClient() {
  const [client, setClient] = useState<MatrixClient | null>(null);
  const [session, setSession] = useState<SessionState>({
    isLoggedIn: false,
    syncing: false,
    connectionStatus: 'disconnected',
  });

  const login = useCallback(async (username: string, password: string) => {
    const nextClient = await loginMatrixUser(username, password);

    setClient(nextClient);
    setSession({
      isLoggedIn: true,
      userId: nextClient.getUserId() ?? undefined,
      homeserverUrl: import.meta.env.VITE_HOMESERVER_URL ?? 'http://localhost:8008',
      syncing: true,
      connectionStatus: 'syncing',
    });

    return nextClient;
  }, []);

  const logout = useCallback(() => {
    if (!client) return;

    client.stopClient();
    setClient(null);
    setSession({
      isLoggedIn: false,
      syncing: false,
      connectionStatus: 'disconnected',
    });
  }, [client]);

  return {
    client,
    session,
    login,
    logout,
  };
}
