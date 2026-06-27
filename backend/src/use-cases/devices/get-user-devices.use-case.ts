import { DeviceRepository } from '../../domain/repositories/device.repository';
import { Device } from '../../domain/entities/device.entity';

export class GetUserDevicesUseCase {
  constructor(private readonly deviceRepository: DeviceRepository) {}

  async execute(userId: string): Promise<Device[]> {
    if (!userId) {
      throw new Error('El userId es requerido');
    }
    return this.deviceRepository.findAllByUserId(userId);
  }
}
