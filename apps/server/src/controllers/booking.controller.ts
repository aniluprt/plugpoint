import { Request, Response } from 'express';
import db from '../config/db';
import { sendSuccess, sendError } from '../utils/response.util';
import crypto from 'crypto';

export const reserveSlot = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const { stationId, connectorType, durationMinutes = 20 } = req.body;

    // Validate station exists
    const station = db.prepare('SELECT * FROM stations WHERE id = ?').get(stationId) as any;
    if (!station) {
      return sendError(res, 'Station not found', 'NOT_FOUND', 404);
    }
    if (!station.is_online) {
      return sendError(res, 'Station is offline', 'BOOK_001', 400);
    }

    // Find connector
    const connector = db.prepare(
      'SELECT * FROM station_connectors WHERE station_id = ? AND connector_type = ?'
    ).get(stationId, connectorType) as any;

    if (!connector || connector.available_units <= 0) {
      return sendError(res, 'No connector available for that type', 'BOOK_001', 409);
    }

    const bookingId = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + durationMinutes * 60000).toISOString();
    const estimatedCost = station.type === 'SWAPPING'
      ? station.price_per_swap || 0
      : (station.price_per_kwh || 0) * 10; // approx 10 kWh estimate

    db.prepare(`
      INSERT INTO bookings 
        (id, user_id, station_id, connector_id, status, expires_at, estimated_cost)
      VALUES (?, ?, ?, ?, 'RESERVED', ?, ?)
    `).run(bookingId, user.userId, stationId, connector.id, expiresAt, estimatedCost);

    // Reduce available units
    db.prepare(
      'UPDATE station_connectors SET available_units = available_units - 1 WHERE id = ?'
    ).run(connector.id);

    const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId);
    return sendSuccess(res, booking, 201);
  } catch (error: any) {
    return sendError(res, error.message, 'SERVER_ERROR', 500);
  }
};

export const getActiveBooking = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const booking = db.prepare(`
      SELECT b.*, s.name AS station_name, s.address_text, s.latitude, s.longitude
      FROM bookings b
      JOIN stations s ON b.station_id = s.id
      WHERE b.user_id = ? AND b.status IN ('RESERVED','ACTIVE')
      ORDER BY b.reserved_at DESC LIMIT 1
    `).get(user.userId);

    return sendSuccess(res, booking || null);
  } catch (error: any) {
    return sendError(res, error.message, 'SERVER_ERROR', 500);
  }
};

export const listBookings = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const bookings = db.prepare(`
      SELECT b.*, s.name AS station_name
      FROM bookings b
      JOIN stations s ON b.station_id = s.id
      WHERE b.user_id = ?
      ORDER BY b.reserved_at DESC
    `).all(user.userId);

    return sendSuccess(res, bookings);
  } catch (error: any) {
    return sendError(res, error.message, 'SERVER_ERROR', 500);
  }
};

export const cancelBooking = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const { id } = req.params;

    const booking = db.prepare(
      'SELECT * FROM bookings WHERE id = ? AND user_id = ?'
    ).get(id, user.userId) as any;

    if (!booking) {
      return sendError(res, 'Booking not found', 'NOT_FOUND', 404);
    }
    if (booking.status !== 'RESERVED') {
      return sendError(res, 'Only reserved bookings can be cancelled', 'BOOK_001', 400);
    }

    db.prepare(
      "UPDATE bookings SET status = 'CANCELLED', cancel_reason = 'User cancelled' WHERE id = ?"
    ).run(id);

    // Release the connector
    if (booking.connector_id) {
      db.prepare(
        'UPDATE station_connectors SET available_units = available_units + 1 WHERE id = ?'
      ).run(booking.connector_id);
    }

    return sendSuccess(res, { message: 'Booking cancelled' });
  } catch (error: any) {
    return sendError(res, error.message, 'SERVER_ERROR', 500);
  }
};