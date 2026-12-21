import { Request, Response } from 'express';
import db from '../config/db';
import { sendSuccess, sendError } from '../utils/response.util';
import crypto from 'crypto';

export const createVehicle = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const {
      make,
      model,
      vehicleType,
      batteryCapacityKwh,
      connectorType,
      supportsSwapping,
    } = req.body;

    const vehicleId = crypto.randomUUID();

    db.prepare(`
      INSERT INTO vehicles 
        (id, user_id, make, model, vehicle_type, battery_capacity_kwh, connector_type, supports_swapping)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      vehicleId,
      user.userId,
      make,
      model,
      vehicleType,
      batteryCapacityKwh,
      connectorType,
      supportsSwapping ? 1 : 0
    );

    const vehicle = db.prepare('SELECT * FROM vehicles WHERE id = ?').get(vehicleId);
    return sendSuccess(res, vehicle, 201);
  } catch (error: any) {
    return sendError(res, error.message, 'SERVER_ERROR', 500);
  }
};

export const listVehicles = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const vehicles = db.prepare('SELECT * FROM vehicles WHERE user_id = ?').all(user.userId) as any[];

    const formatted = vehicles.map((v) => ({
      ...v,
      supports_swapping: Boolean(v.supports_swapping),
      is_primary: Boolean(v.is_primary),
    }));

    return sendSuccess(res, formatted);
  } catch (error: any) {
    return sendError(res, error.message, 'SERVER_ERROR', 500);
  }
};

export const deleteVehicle = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const { id } = req.params;

    const result = db.prepare('DELETE FROM vehicles WHERE id = ? AND user_id = ?').run(id, user.userId);

    if (result.changes === 0) {
      return sendError(res, 'Vehicle not found', 'NOT_FOUND', 404);
    }

    return sendSuccess(res, { message: 'Vehicle deleted' });
  } catch (error: any) {
    return sendError(res, error.message, 'SERVER_ERROR', 500);
  }
};