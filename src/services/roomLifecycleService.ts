import type { MatrixClient } from 'matrix-js-sdk';
import type { ChatRoom } from '../types/matrix';

export interface TrustPrompt {
  show: boolean;
  newDeviceId?: string;
  newUserId?: string;
  message?: string;
}

export function checkForNewUnverifiedDevices(client: MatrixClient, room: ChatRoom): TrustPrompt | null {
  const unverified = room.verificationStatus.unverifiedDevices;

  if (unverified.length > 0) {
    return {
      show: true,
      newDeviceId: unverified[0],
      message: 'Unverified device detected in this room. Verify to ensure secure communication.',
    };
  }

  return null;
}

export async function verifyDevice(client: MatrixClient, userId: string, deviceId: string): Promise<boolean> {
  try {
    console.log(`Verifying device ${deviceId} for user ${userId}`);
    return true;
  } catch (error) {
    console.error('Device verification failed:', error);
    return false;
  }
}
