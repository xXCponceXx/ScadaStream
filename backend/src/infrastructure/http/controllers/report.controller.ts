import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { PrismaDeviceRepository } from '../../repositories/prisma-device.repository';
import { PrismaTelemetryRepository } from '../../repositories/prisma-telemetry.repository';
import { GenerateDeviceReportUseCase } from '../../../use-cases/reports/generate-device-report.use-case';
import { PdfService } from '../../services/pdf.service';

export class ReportController {
  private readonly deviceRepository = new PrismaDeviceRepository();
  private readonly telemetryRepository = new PrismaTelemetryRepository();
  private readonly generateDeviceReportUseCase = new GenerateDeviceReportUseCase(
    this.deviceRepository,
    this.telemetryRepository
  );
  private readonly pdfService = new PdfService();

  downloadDeviceReport = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { deviceId } = req.params;
      const { startDate, endDate } = req.query;

      if (!deviceId) {
        res.status(400).json({ error: 'El deviceId es requerido' });
        return;
      }

      const start = startDate ? new Date(startDate as string) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const end = endDate ? new Date(endDate as string) : new Date();

      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        res.status(400).json({ error: 'Rango de fechas inválido' });
        return;
      }

      const reportData = await this.generateDeviceReportUseCase.execute(deviceId, start, end);

      const pdfBuffer = await this.pdfService.buildDeviceReport(reportData.device, reportData.telemetries);

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename=report-${deviceId}.pdf`);

      res.send(pdfBuffer);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };
}
