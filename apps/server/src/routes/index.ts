import { Router } from 'express';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import vehicleRoutes from './vehicle.routes';
import stationRoutes from './station.routes';
import routeRoutes from './route.routes';
import bookingRoutes from './booking.routes';
import sessionRoutes from './session.routes';
import paymentRoutes from './payment.routes';
import reportRoutes from './report.routes';
import sosRoutes from './sos.routes';
import { sendSuccess } from '../utils/response.util';

const router = Router();

router.get('/health', (req, res) =>
  sendSuccess(res, { status: 'OK', timestamp: new Date() })
);

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/vehicles', vehicleRoutes);
router.use('/stations', stationRoutes);
router.use('/route', routeRoutes);
router.use('/bookings', bookingRoutes);
router.use('/sessions', sessionRoutes);
router.use('/payments', paymentRoutes);
router.use('/reports', reportRoutes);
router.use('/sos', sosRoutes);

export default router;