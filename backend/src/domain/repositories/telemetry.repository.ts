import { Telemetry } from '../entities/telemetry.entity';

export interface TelemetryRepository {
  create(telemetry: Omit<Telemetry, 'id' | 'timestamp'>): Promise<Telemetry>;
  findAllByDeviceIdAndRange(deviceId: string, startDate: Date, endDate: Date): Promise<Telemetry[]>;
}
