import { prisma } from '../config/prisma';
import { TelemetryRepository } from '../../domain/repositories/telemetry.repository';
import { Telemetry } from '../../domain/entities/telemetry.entity';

export class PrismaTelemetryRepository implements TelemetryRepository {
  async create(telemetry: Omit<Telemetry, 'id' | 'timestamp'>): Promise<Telemetry> {
    const created = await prisma.telemetry.create({
      data: {
        deviceId: telemetry.deviceId,
        payload: telemetry.payload as any,
      },
    });

    return {
      id: created.id,
      deviceId: created.deviceId,
      payload: created.payload,
      timestamp: created.timestamp,
    };
  }

  async findAllByDeviceIdAndRange(deviceId: string, startDate: Date, endDate: Date): Promise<Telemetry[]> {
    const readings = await prisma.telemetry.findMany({
      where: {
        deviceId,
        timestamp: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: {
        timestamp: 'asc',
      },
    });

    return readings.map((r) => ({
      id: r.id,
      deviceId: r.deviceId,
      payload: r.payload,
      timestamp: r.timestamp,
    }));
  }
}
