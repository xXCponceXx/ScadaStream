import { DeviceRepository } from '../../domain/repositories/device.repository';
import { TelemetryRepository } from '../../domain/repositories/telemetry.repository';
import { Device } from '../../domain/entities/device.entity';
import { Telemetry } from '../../domain/entities/telemetry.entity';

export interface DeviceReportData {
  device: Device;
  telemetries: Telemetry[];
  startDate: Date;
  endDate: Date;
  summary: {
    totalReadings: number;
  };
}

export class GenerateDeviceReportUseCase {
  constructor(
    private readonly deviceRepository: DeviceRepository,
    private readonly telemetryRepository: TelemetryRepository
  ) {}

  async execute(deviceId: string, startDate: Date, endDate: Date): Promise<DeviceReportData> {
    if (!deviceId) {
      throw new Error('El deviceId es requerido');
    }

    const device = await this.deviceRepository.findById(deviceId);
    if (!device) {
      throw new Error('El dispositivo solicitado no existe');
    }

    const telemetries = await this.telemetryRepository.findAllByDeviceIdAndRange(deviceId, startDate, endDate);

    return {
      device,
      telemetries,
      startDate,
      endDate,
      summary: {
        totalReadings: telemetries.length,
      },
    };
  }
}
