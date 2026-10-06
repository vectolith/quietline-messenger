export type TrustStatus = 'verified' | 'unverified' | 'unknown';

export interface TrustState {
  encrypted: boolean;
  verified: boolean;
  deviceStatus: TrustStatus;
}

export interface ChatMessage {
  id: string;
  sender: string;
  content: string;
  timestamp: number;
  status: 'sending' | 'sent' | 'failed';
  encrypted: boolean;
}

export interface VerificationStatus {
  state: 'pending' | 'verified' | 'unverified';
  unverifiedDevices: string[];
  prompt?: boolean;
}

export interface ChatRoom {
  id: string;
  name: string;
  encrypted: boolean;
  members: string[];
  unreadCount: number;
  trustStatus: TrustState;
  verificationStatus: VerificationStatus;
}

export interface SessionState {
  isLoggedIn: boolean;
  userId?: string;
  displayName?: string;
  accessToken?: string;
  homeserverUrl?: string;
  syncing: boolean;
  syncError?: string;
  connectionStatus: 'connected' | 'syncing' | 'disconnected' | 'error';
}

export interface MatrixClientConfig {
  homeserverUrl: string;
  userId: string;
  accessToken: string;
  deviceId: string;
}

export interface DeviceVerificationState {
  currentDeviceId: string | null;
  currentDeviceTrusted: boolean;
  unverifiedDevices: string[];
  allDevicesTrusted: boolean;
}
