import { Router } from 'express';
import authRoutes from './auth.routes';
import stationRoutes from './station.routes'; // <-- Add this
import { sendSuccess } from '../utils/response.util';

const router = Router();

router.get('/health', (req, res) => sendSuccess(res, { status: 'OK', timestamp: new Date() }));
router.use('/auth', authRoutes);
router.use('/stations', stationRoutes); // <-- Add this

export default router;