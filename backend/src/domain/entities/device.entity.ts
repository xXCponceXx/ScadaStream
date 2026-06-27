export type DeviceStatus = 'ONLINE' | 'OFFLINE' | 'MAINTENANCE';

export interface Device {
  id: string;
  name: string;
  serialNumber: string;
  type: string;
  status: DeviceStatus;
  location: string | null;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}
