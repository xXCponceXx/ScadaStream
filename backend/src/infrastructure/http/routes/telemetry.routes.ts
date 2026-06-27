import { Router } from 'express';
import { TelemetryController } from '../controllers/telemetry.controller';

const router = Router();
const telemetryController = new TelemetryController();

router.post('/ingest', telemetryController.ingest);

export default router;
