import type { ChatRoom, TrustState } from '../types/matrix';

export function getTrustStateForRoom(room: ChatRoom | null): TrustState | null {
  if (!room) return null;

  return {
    encrypted: room.encrypted,
    verified: room.verificationStatus.state === 'verified',
    deviceStatus:
      room.verificationStatus.state === 'verified'
        ? 'verified'
        : room.verificationStatus.state === 'pending'
          ? 'unknown'
          : 'unverified',
  };
}
