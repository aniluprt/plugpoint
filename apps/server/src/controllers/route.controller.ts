import { Request, Response } from 'express';
import db from '../config/db';
import { sendSuccess, sendError } from '../utils/response.util';

// Haversine distance in km
function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export const estimateRoute = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const { vehicleId, start, end, currentSocPercent = 100 } = req.body;

    if (!start || !end || !vehicleId) {
      return sendError(res, 'vehicleId, start, end are required', 'VAL_001', 400);
    }

    const vehicle = db
      .prepare('SELECT * FROM vehicles WHERE id = ? AND user_id = ?')
      .get(vehicleId, user.userId) as any;

    if (!vehicle) {
      return sendError(res, 'Vehicle not found', 'NOT_FOUND', 404);
    }

    const distanceKm = haversineKm(start.lat, start.lng, end.lat, end.lng);

    // Baseline consumption: ~80 Wh/km for 2W, ~150 Wh/km for 3W, ~200 Wh/km for 4W
    const baseWhPerKm =
      vehicle.vehicle_type === '2W' ? 80 : vehicle.vehicle_type === '3W' ? 150 : 200;

    // Simplistic terrain factor: 20% penalty for hilly routes (Nepal default)
    const terrainFactor = 1.2;

    // Very rough elevation penalty (real version uses Mapbox elevation API)
    const altitudeGainM = 500; // placeholder — later: from elevation profile
    const massKg =
      vehicle.vehicle_type === '2W' ? 120 : vehicle.vehicle_type === '3W' ? 400 : 1600;
    const altEnergyWh = (altitudeGainM * massKg * 9.81) / 3600 / 0.85;

    const totalConsumptionWh =
      baseWhPerKm * distanceKm * terrainFactor + altEnergyWh;
    const totalConsumptionKwh = totalConsumptionWh / 1000;

    const batteryKwh = vehicle.battery_capacity_kwh;
    const usableKwh = (batteryKwh * currentSocPercent) / 100;
    const estimatedRangeKm = (usableKwh * 1000) / (baseWhPerKm * terrainFactor);

    const canReachDestination = estimatedRangeKm >= distanceKm;

    // If we can't reach, find a station along the way that's within range
    const recommendedStops: any[] = [];
    if (!canReachDestination) {
      const stations = db.prepare('SELECT * FROM stations WHERE is_online = 1').all() as any[];
      const candidates = stations
        .map((s) => ({
          stationId: s.id,
          name: s.name,
          atKm: haversineKm(start.lat, start.lng, s.latitude, s.longitude),
          distanceToStart: haversineKm(start.lat, start.lng, s.latitude, s.longitude),
          type: s.type,
          pricePerKwh: s.price_per_kwh,
          pricePerSwap: s.price_per_swap,
        }))
        .filter((c) => c.atKm <= estimatedRangeKm && c.atKm > 5)
        .sort((a, b) => b.atKm - a.atKm) // farthest reachable
        .slice(0, 2);

      for (const c of candidates) {
        recommendedStops.push({
          stationId: c.stationId,
          name: c.name,
          atKm: Math.round(c.atKm * 10) / 10,
          chargeMinutes: 30,
        });
      }
    }

    return sendSuccess(res, {
      distanceKm: Math.round(distanceKm * 10) / 10,
      estimatedConsumptionKwh: Math.round(totalConsumptionKwh * 100) / 100,
      estimatedRangeKm: Math.round(estimatedRangeKm),
      canReachDestination,
      recommendedStops,
    });
  } catch (error: any) {
    return sendError(res, error.message, 'SERVER_ERROR', 500);
  }
};