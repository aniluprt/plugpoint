import { Request, Response } from 'express';
import db from '../config/db';
import { sendSuccess, sendError } from '../utils/response.util';

export const startSession = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const { bookingId } = req.params;

    const booking = db.prepare(
      'SELECT * FROM bookings WHERE id = ? AND user_id = ?'
    ).get(bookingId, user.userId) as any;

    if (!booking) {
      return sendError(res, 'Booking not found', 'NOT_FOUND', 404);
    }

    if (booking.status !== 'RESERVED') {
      return sendError(res, 'Booking is not in RESERVED state', 'BOOK_001', 400);
    }

    // Check if reservation expired
    if (new Date(booking.expires_at) < new Date()) {
      db.prepare("UPDATE bookings SET status = 'EXPIRED' WHERE id = ?").run(bookingId);
      return sendError(res, 'Reservation expired', 'BOOK_002', 400);
    }

    // Check payment status
    const payment = db.prepare(
      "SELECT * FROM payments WHERE booking_id = ? AND status = 'PAID'"
    ).get(bookingId);

    if (!payment) {
      return sendError(res, 'Payment not confirmed for this booking', 'PAY_001', 402);
    }

    db.prepare(
      "UPDATE bookings SET status = 'ACTIVE', started_at = CURRENT_TIMESTAMP WHERE id = ?"
    ).run(bookingId);

    const updated = db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId);
    return sendSuccess(res, updated);
  } catch (error: any) {
    return sendError(res, error.message, 'SERVER_ERROR', 500);
  }
};

export const stopSession = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const { id } = req.params;
    const { energyKwh } = req.body;

    const booking = db.prepare(
      'SELECT * FROM bookings WHERE id = ? AND user_id = ?'
    ).get(id, user.userId) as any;

    if (!booking) {
      return sendError(res, 'Session not found', 'NOT_FOUND', 404);
    }
    if (booking.status !== 'ACTIVE') {
      return sendError(res, 'Session is not active', 'BOOK_001', 400);
    }

    const station = db.prepare('SELECT * FROM stations WHERE id = ?').get(booking.station_id) as any;
    const finalEnergy = energyKwh || 0;
    const totalCost = station.type === 'SWAPPING'
      ? station.price_per_swap || 0
      : finalEnergy * (station.price_per_kwh || 0);

    db.prepare(`
      UPDATE bookings 
      SET status = 'COMPLETED', ended_at = CURRENT_TIMESTAMP, energy_kwh = ?, total_cost = ?
      WHERE id = ?
    `).run(finalEnergy, totalCost, id);

    // Free up connector
    if (booking.connector_id) {
      db.prepare(
        'UPDATE station_connectors SET available_units = available_units + 1 WHERE id = ?'
      ).run(booking.connector_id);
    }

    const updated = db.prepare('SELECT * FROM bookings WHERE id = ?').get(id);
    return sendSuccess(res, updated);
  } catch (error: any) {
    return sendError(res, error.message, 'SERVER_ERROR', 500);
  }
};

export const getInvoice = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const invoice = db.prepare('SELECT * FROM invoices WHERE id = ?').get(id) as any;

    if (!invoice) {
      return sendError(res, 'Invoice not found', 'NOT_FOUND', 404);
    }

    return sendSuccess(res, {
      ...invoice,
      pdfUrl: invoice.pdf_url,
    });
  } catch (error: any) {
    return sendError(res, error.message, 'SERVER_ERROR', 500);
  }
};