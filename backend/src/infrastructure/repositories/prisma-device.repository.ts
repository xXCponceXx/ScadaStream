import { prisma } from '../config/prisma';
import { DeviceRepository } from '../../domain/repositories/device.repository';
import { Device, DeviceStatus } from '../../domain/entities/device.entity';

export class PrismaDeviceRepository implements DeviceRepository {
  async create(device: Omit<Device, 'id' | 'createdAt' | 'updatedAt'>): Promise<Device> {
    const created = await prisma.device.create({
      data: {
        name: device.name,
        serialNumber: device.serialNumber,
        type: device.type,
        status: device.status,
        location: device.location,
        userId: device.userId,
      },
    });

    return {
      id: created.id,
      name: created.name,
      serialNumber: created.serialNumber,
      type: created.type,
      status: created.status as DeviceStatus,
      location: created.location,
      userId: created.userId,
      createdAt: created.createdAt,
      updatedAt: created.updatedAt,
    };
  }

  async findBySerialNumber(serialNumber: string): Promise<Device | null> {
    const device = await prisma.device.findUnique({
      where: { serialNumber },
    });

    if (!device) return null;

    return {
      id: device.id,
      name: device.name,
      serialNumber: device.serialNumber,
      type: device.type,
      status: device.status as DeviceStatus,
      location: device.location,
      userId: device.userId,
      createdAt: device.createdAt,
      updatedAt: device.updatedAt,
    };
  }

  async findAllByUserId(userId: string): Promise<Device[]> {
    const devices = await prisma.device.findMany({
      where: { userId },
    });

    return devices.map((device) => ({
      id: device.id,
      name: device.name,
      serialNumber: device.serialNumber,
      type: device.type,
      status: device.status as DeviceStatus,
      location: device.location,
      userId: device.userId,
      createdAt: device.createdAt,
      updatedAt: device.updatedAt,
    }));
  }

  async findById(id: string): Promise<Device | null> {
    const device = await prisma.device.findUnique({
      where: { id },
    });

    if (!device) return null;

    return {
      id: device.id,
      name: device.name,
      serialNumber: device.serialNumber,
      type: device.type,
      status: device.status as DeviceStatus,
      location: device.location,
      userId: device.userId,
      createdAt: device.createdAt,
      updatedAt: device.updatedAt,
    };
  }
}
