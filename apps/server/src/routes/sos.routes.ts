import { Router } from 'express';
import { triggerSos } from '../controllers/sos.controller';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();
router.use(requireAuth);

router.post('/', triggerSos);

export default router;