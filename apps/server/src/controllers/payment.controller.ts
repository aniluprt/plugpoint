import { Request, Response } from 'express';
import db from '../config/db';
import { sendSuccess, sendError } from '../utils/response.util';
import crypto from 'crypto';

export const initiatePayment = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const { bookingId, gateway } = req.body;

    const booking = db.prepare(
      'SELECT * FROM bookings WHERE id = ? AND user_id = ?'
    ).get(bookingId, user.userId) as any;

    if (!booking) {
      return sendError(res, 'Booking not found', 'NOT_FOUND', 404);
    }

    const paymentId = crypto.randomUUID();
    const amount = booking.estimated_cost || 0;
    const idempotencyKey = crypto.randomUUID();

    db.prepare(`
      INSERT INTO payments (id, booking_id, user_id, gateway, amount, status, idempotency_key)
      VALUES (?, ?, ?, ?, ?, 'PENDING', ?)
    `).run(paymentId, bookingId, user.userId, gateway, amount, idempotencyKey);

    // Mock redirect URL (real gateways: eSewa/Khalti/Fonepay)
    const redirectUrl = gateway === 'CASH'
      ? null
      : `https://mock-payment-gateway.local/pay?pid=${paymentId}&amount=${amount}`;

    return sendSuccess(res, { paymentId, redirectUrl, amount, gateway });
  } catch (error: any) {
    return sendError(res, error.message, 'SERVER_ERROR', 500);
  }
};

export const verifyPayment = async (req: Request, res: Response) => {
  try {
    const { paymentId } = req.params;

    const payment = db.prepare('SELECT * FROM payments WHERE id = ?').get(paymentId) as any;
    if (!payment) {
      return sendError(res, 'Payment not found', 'NOT_FOUND', 404);
    }

    // In production, verify with gateway server-to-server.
    // For dev: mark as PAID immediately.
    db.prepare(
      "UPDATE payments SET status = 'PAID', paid_at = CURRENT_TIMESTAMP, gateway_ref = ? WHERE id = ?"
    ).run(`mock_ref_${Date.now()}`, paymentId);

    return sendSuccess(res, { message: 'Payment verified', paymentId });
  } catch (error: any) {
    return sendError(res, error.message, 'SERVER_ERROR', 500);
  }
};

export const paymentWebhook = async (req: Request, res: Response) => {
  try {
    const { gateway } = req.params;
    const { paymentId, status } = req.body;

    if (!paymentId) {
      return sendError(res, 'Missing paymentId', 'VAL_001', 400);
    }

    if (status === 'success') {
      db.prepare(
        "UPDATE payments SET status = 'PAID', paid_at = CURRENT_TIMESTAMP WHERE id = ?"
      ).run(paymentId);
    } else {
      db.prepare("UPDATE payments SET status = 'FAILED' WHERE id = ?").run(paymentId);
    }

    return sendSuccess(res, { received: true, gateway });
  } catch (error: any) {
    return sendError(res, error.message, 'SERVER_ERROR', 500);
  }
};

export const paymentHistory = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const payments = db.prepare(
      'SELECT * FROM payments WHERE user_id = ? ORDER BY created_at DESC'
    ).all(user.userId);

    return sendSuccess(res, payments);
  } catch (error: any) {
    return sendError(res, error.message, 'SERVER_ERROR', 500);
  }
};