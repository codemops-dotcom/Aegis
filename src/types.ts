export type MessageType = 'text' | 'image' | 'video' | 'file';

export interface User {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  username?: string;
  bio?: string;
  phone?: string;
  status?: 'online' | 'offline';
  lastSeen?: string;
}

export interface Chat {
  id: string;
  participants: string[];
  updatedAt: any;
  mutedBy?: string[];
  isGroup?: boolean;
  name?: string;
  createdBy?: string;
  lastMessage?: {
    text: string;
    senderId: string;
    timestamp: any;
  };
}

export interface Message {
  id: string;
  senderId: string;
  text?: string;
  type: MessageType;
  fileUrl?: string;
  ttl?: number;
  expiresAt?: any;
  timestamp: any;
  reactions?: { [emoji: string]: string[] }; // emoji -> list of uids
  status?: 'sent' | 'delivered' | 'read';
}

export interface Call {
  id: string;
  callerId: string;
  receiverId: string;
  type: 'audio' | 'video';
  status: 'ringing' | 'active' | 'ended';
  roomName?: string;
  offer?: RTCSessionDescriptionInit;
  answer?: RTCSessionDescriptionInit;
  createdAt: any;
}
