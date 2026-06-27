import { DeviceRepository } from '../../domain/repositories/device.repository';
import { Device } from '../../domain/entities/device.entity';

export interface RegisterDeviceDto {
  name: string;
  serialNumber: string;
  type: string;
  location?: string | null;
  userId: string;
}

export class RegisterDeviceUseCase {
  constructor(private readonly deviceRepository: DeviceRepository) {}

  async execute(dto: RegisterDeviceDto): Promise<Device> {
    const { name, serialNumber, type, location, userId } = dto;

    if (!name || !serialNumber || !type || !userId) {
      throw new Error('Todos los campos obligatorios deben estar presentes');
    }

    const existingDevice = await this.deviceRepository.findBySerialNumber(serialNumber);
    if (existingDevice) {
      throw new Error('El número de serie ya está registrado');
    }

    return this.deviceRepository.create({
      name,
      serialNumber,
      type,
      status: 'OFFLINE',
      location: location || null,
      userId,
    });
  }
}
