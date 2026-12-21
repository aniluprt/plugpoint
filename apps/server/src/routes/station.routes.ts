import { Router } from 'express';
import {
  getNearbyStations,
  getStationById,
} from '../controllers/station.controller';
import {
  listReportsByStation,
  createReview,
  listReviewsByStation,
} from '../controllers/report.controller';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();

router.get('/', getNearbyStations);
router.get('/:id', getStationById);
router.get('/:stationId/reports', listReportsByStation);
router.get('/:stationId/reviews', listReviewsByStation);
router.post('/:stationId/reviews', requireAuth, createReview);

export default router;