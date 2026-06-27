import { Device } from '../entities/device.entity';

export interface DeviceRepository {
  create(device: Omit<Device, 'id' | 'createdAt' | 'updatedAt'>): Promise<Device>;
  findBySerialNumber(serialNumber: string): Promise<Device | null>;
  findAllByUserId(userId: string): Promise<Device[]>;
  findById(id: string): Promise<Device | null>;
}
