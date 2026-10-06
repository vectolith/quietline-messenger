import type { MatrixClient, Room, MatrixEvent } from 'matrix-js-sdk';

/**
 * Chat app state types
 */

export interface ChatMessage {
  id: string;
  sender: string;
  content: string;
  timestamp: number;
  status: 'sending' | 'sent' | 'failed';
  encrypted: boolean;
}

export interface ChatRoom {
  id: string;
  name: string;
  encrypted: boolean;
  members: string[];
  lastMessage?: ChatMessage;
  unreadCount: number;
  trustStatus: TrustStatus;
  verificationStatus: VerificationStatus;
}

export interface TrustStatus {
  isEncrypted: boolean;
  isVerified: boolean;
  deviceStatus: 'verified' | 'unverified' | 'unknown';
  lastVerifiedAt?: number;
}

export interface VerificationStatus {
  state: 'pending' | 'verified' | 'unverified';
  unverifiedDevices: string[];
  prompt?: boolean;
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

export interface ChatState {
  session: SessionState;
  rooms: ChatRoom[];
  activeRoomId: string | null;
  messages: Record<string, ChatMessage[]>;
  loading: boolean;
  error?: string;
}

export interface MatrixClientConfig {
  homeserverUrl: string;
  userId: string;
  accessToken: string;
  deviceId: string;
}
