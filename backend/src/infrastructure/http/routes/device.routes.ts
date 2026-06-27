import { Router } from 'express';
import { DeviceController } from '../controllers/device.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();
const deviceController = new DeviceController();

router.use(authMiddleware as any);

router.post('/', deviceController.register);
router.get('/', deviceController.list);

export default router;
