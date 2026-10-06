import { useCallback, useEffect, useState } from 'react';
import type { MatrixClient } from 'matrix-js-sdk';
import type { DeviceVerificationState } from '../types/matrix';

export function getDeviceVerificationState(client: MatrixClient): Promise<DeviceVerificationState> {
  return Promise.resolve({
    currentDeviceId: client.getDeviceId() ?? null,
    currentDeviceTrusted: true,
    unverifiedDevices: [],
    allDevicesTrusted: true,
  });
}

export function useDeviceVerification(client: MatrixClient | null) {
  const [verificationState, setVerificationState] = useState<DeviceVerificationState>({
    currentDeviceId: null,
    currentDeviceTrusted: false,
    unverifiedDevices: [],
    allDevicesTrusted: false,
  });
  const [showVerificationPrompt, setShowVerificationPrompt] = useState(false);

  const checkDeviceVerification = useCallback(async () => {
    if (!client) return;
    const state = await getDeviceVerificationState(client);
    setVerificationState(state);
    if (state.unverifiedDevices.length > 0) setShowVerificationPrompt(true);
  }, [client]);

  useEffect(() => {
    if (client) { checkDeviceVerification(); }
  }, [client, checkDeviceVerification]);

  const dismissVerificationPrompt = useCallback(() => setShowVerificationPrompt(false), []);

  return { verificationState, showVerificationPrompt, checkDeviceVerification, dismissVerificationPrompt };
}

export { getDeviceVerificationState as default };
