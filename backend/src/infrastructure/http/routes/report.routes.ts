import { Router } from 'express';
import { ReportController } from '../controllers/report.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();
const reportController = new ReportController();

router.use(authMiddleware as any);

router.get('/device/:deviceId', reportController.downloadDeviceReport);

export default router;
