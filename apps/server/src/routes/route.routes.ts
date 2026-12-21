import { Router } from 'express';
import { estimateRoute } from '../controllers/route.controller';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();
router.use(requireAuth);

router.post('/estimate', estimateRoute);

export default router;