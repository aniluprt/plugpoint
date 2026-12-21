import { Router } from 'express';
import {
  initiatePayment,
  verifyPayment,
  paymentWebhook,
  paymentHistory,
} from '../controllers/payment.controller';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();

// Webhook is unauthenticated (gateway calls it)
router.post('/webhook/:gateway', paymentWebhook);

// Everything else requires auth
router.use(requireAuth);
router.post('/initiate', initiatePayment);
router.post('/verify/:paymentId', verifyPayment);
router.get('/history', paymentHistory);

export default router;