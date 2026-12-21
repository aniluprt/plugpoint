import { Router } from 'express';
import { createVehicle, listVehicles, deleteVehicle } from '../controllers/vehicle.controller';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();
router.use(requireAuth);

router.post('/', createVehicle);
router.get('/', listVehicles);
router.delete('/:id', deleteVehicle);

export default router;