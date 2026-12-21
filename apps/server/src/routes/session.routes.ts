import { Router } from 'express';
import { startSession, stopSession, getInvoice } from '../controllers/session.controller';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();
router.use(requireAuth);

router.post('/:bookingId/start', startSession);
router.post('/:id/stop', stopSession);
router.get('/:id/invoice', getInvoice);

export default router;