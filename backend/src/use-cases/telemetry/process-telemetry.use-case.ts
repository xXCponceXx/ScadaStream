import { TelemetryRepository } from '../../domain/repositories/telemetry.repository';
import { Telemetry } from '../../domain/entities/telemetry.entity';

export class ProcessTelemetryUseCase {
  constructor(private readonly telemetryRepository: TelemetryRepository) {}

  async execute(deviceId: string, payload: any): Promise<Telemetry> {
    if (!deviceId || !payload) {
      throw new Error('DeviceId y payload son requeridos');
    }
    return this.telemetryRepository.create({
      deviceId,
      payload,
    });
  }
}
