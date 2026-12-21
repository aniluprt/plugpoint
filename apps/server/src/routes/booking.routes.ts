import { Router } from 'express';
import {
  reserveSlot,
  getActiveBooking,
  listBookings,
  cancelBooking,
} from '../controllers/booking.controller';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();
router.use(requireAuth);

router.post('/reserve', reserveSlot);
router.get('/active', getActiveBooking);
router.get('/', listBookings);
router.post('/:id/cancel', cancelBooking);

export default router;