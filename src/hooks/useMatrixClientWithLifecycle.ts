import { useCallback, useEffect, useRef, useState } from 'react';
import type { MatrixClient } from 'matrix-js-sdk';
import type { SessionState } from '../types/matrix';
import { loadSession, clearSession, saveSession } from '../services/sessionService';

export function useSessionLifecycle() {
  const [session, setSession] = useState<SessionState>({ isLoggedIn: false, syncing: false, connectionStatus: 'disconnected' });
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttemptRef = useRef(0);

  useEffect(() => {
    const stored = loadSession();
    if (stored) {
      setSession({
        isLoggedIn: true,
        userId: stored.userId,
        accessToken: stored.accessToken,
        homeserverUrl: stored.homeserverUrl,
        displayName: stored.displayName,
        syncing: false,
        connectionStatus: 'disconnected',
      });
    }
  }, []);

  const updateSyncStatus = useCallback((state: string) => {
    setSession((prev) => ({
      ...prev,
      syncing: state !== 'PREPARED',
      connectionStatus: state === 'PREPARED' ? 'connected' : state === 'SYNCING' ? 'syncing' : 'disconnected',
    }));
  }, []);

  const handleSyncError = useCallback((error: Error) => {
    console.error('Sync error:', error);
    setSession((prev) => ({ ...prev, syncError: error.message, connectionStatus: 'error' }));
  }, []);

  const clearSessionData = useCallback(() => {
    clearSession();
    if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
    reconnectAttemptRef.current = 0;
    setSession({ isLoggedIn: false, syncing: false, connectionStatus: 'disconnected' });
  }, []);

  const attemptReconnect = useCallback((client: MatrixClient, delay = 5000) => {
    if (reconnectAttemptRef.current >= 5) {
      setSession((prev) => ({ ...prev, connectionStatus: 'error', syncError: 'Max reconnect attempts reached' }));
      return;
    }

    reconnectTimeoutRef.current = setTimeout(() => {
      reconnectAttemptRef.current += 1;
      console.log(`Attempting reconnect (${reconnectAttemptRef.current}/5)`);
      client.startClient({ initialSyncLimit: 20 }).catch((error) => {
        console.error('Reconnect failed:', error);
        attemptReconnect(client, delay * 2);
      });
    }, delay);
  }, []);

  const resetReconnectCounter = useCallback(() => {
    reconnectAttemptsRef.current = 0;
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
  }, []);

  return { session, updateSyncStatus, handleSyncError, attemptReconnect, clearSessionData, resetReconnectCounter };
}
