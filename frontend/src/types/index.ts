export type UserRole = 'ADMIN' | 'OPERATOR' | 'VIEWER';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt?: string;
  updatedAt?: string;
}

export type DeviceStatus = 'ONLINE' | 'OFFLINE' | 'MAINTENANCE';

export interface Device {
  id: string;
  name: string;
  serialNumber: string;
  type: string;
  status: DeviceStatus;
  location: string | null;
  userId: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Telemetry {
  id: string;
  payload: any;
  timestamp: string;
  deviceId: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}
