export interface DeviceItem {
  id: string;
  userId: string;
  name: string;
  platform: string;
  online: boolean;
  lastSeenAt: string;
  createdAt: string;
}

export interface PairRequestResult {
  id: string;
  userId: string;
  code: string;
  expiresAt: string;
}
