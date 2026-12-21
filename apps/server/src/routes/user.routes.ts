import { Router } from 'express';
import { getMe, updateMe, submitKyc } from '../controllers/user.controller';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();
router.use(requireAuth);

router.get('/me', getMe);
router.patch('/me', updateMe);
router.post('/kyc', submitKyc);

export default router;