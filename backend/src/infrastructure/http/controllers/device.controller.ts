import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { PrismaDeviceRepository } from '../../repositories/prisma-device.repository';
import { RegisterDeviceUseCase } from '../../../use-cases/devices/register-device.use-case';
import { GetUserDevicesUseCase } from '../../../use-cases/devices/get-user-devices.use-case';

export class DeviceController {
  private readonly deviceRepository = new PrismaDeviceRepository();
  private readonly registerDeviceUseCase = new RegisterDeviceUseCase(this.deviceRepository);
  private readonly getUserDevicesUseCase = new GetUserDevicesUseCase(this.deviceRepository);

  register = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { name, serialNumber, type, location } = req.body;
      const userId = req.user?.id;

      if (!userId) {
        res.status(401).json({ error: 'Usuario no autenticado' });
        return;
      }

      const device = await this.registerDeviceUseCase.execute({
        name,
        serialNumber,
        type,
        location,
        userId,
      });

      res.status(201).json(device);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  list = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;

      if (!userId) {
        res.status(401).json({ error: 'Usuario no autenticado' });
        return;
      }

      const devices = await this.getUserDevicesUseCase.execute(userId);
      res.status(200).json(devices);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };
}
