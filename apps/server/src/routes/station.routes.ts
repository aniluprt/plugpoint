import { Router } from 'express';
import { getNearbyStations, getStationById } from '../controllers/station.controller';

const router = Router();

router.get('/', getNearbyStations);
router.get('/:id', getStationById);

export default router;