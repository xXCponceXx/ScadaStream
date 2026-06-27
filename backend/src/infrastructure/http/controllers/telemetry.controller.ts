import { Request, Response } from 'express';
import { PrismaTelemetryRepository } from '../../repositories/prisma-telemetry.repository';
import { ProcessTelemetryUseCase } from '../../../use-cases/telemetry/process-telemetry.use-case';
import { SocketServer } from '../../sockets/socket.server';

export class TelemetryController {
  private readonly telemetryRepository = new PrismaTelemetryRepository();
  private readonly processTelemetryUseCase = new ProcessTelemetryUseCase(this.telemetryRepository);
  private readonly socketServer = SocketServer.getInstance();

  ingest = async (req: Request, res: Response): Promise<void> => {
    try {
      const { deviceId, payload } = req.body;

      if (!deviceId || !payload) {
        res.status(400).json({ error: 'DeviceId y payload son requeridos' });
        return;
      }

      const telemetry = await this.processTelemetryUseCase.execute(deviceId, payload);

      this.socketServer.broadcastTelemetry(deviceId, telemetry.payload);

      res.status(202).json({
        message: 'Lectura de telemetría aceptada y transmitida',
        telemetry,
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };
}
