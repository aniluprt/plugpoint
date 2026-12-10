import { Request, Response } from 'express';
import db from '../config/db';
import { sendSuccess, sendError } from '../utils/response.util';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import crypto from 'crypto';

// Mock OTP store (in production, use Redis or DB)
const otpStore = new Map<string, string>();

export const sendOtp = async (req: Request, res: Response) => {
  const { phone } = req.body;
  
  // Generate a 6-digit OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  otpStore.set(phone, otp);

  // TODO: Integrate Sparrow SMS here
  console.log(`[SMS MOCK] OTP for ${phone} is: ${otp}`);

  return sendSuccess(res, { message: 'OTP sent successfully', expiresIn: 300 });
};

export const verifyOtp = async (req: Request, res: Response) => {
  const { phone, otp } = req.body;
  const storedOtp = otpStore.get(phone);

  // For dev purposes, accept '123456' or the generated OTP
  if (otp !== '123456' && storedOtp !== otp) {
    return sendError(res, 'Invalid or expired OTP', 'AUTH_002', 401);
  }

  // Check if user exists in SQLite
  let user = db.prepare('SELECT * FROM users WHERE phone = ?').get(phone) as any;

  if (!user) {
    // Create new user
    const userId = crypto.randomUUID();
    const insert = db.prepare('INSERT INTO users (id, phone) VALUES (?, ?)');
    insert.run(userId, phone);
    user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  }

  // Clear OTP after use
  otpStore.delete(phone);

  // Generate JWT
  const token = jwt.sign({ userId: user.id, phone: user.phone }, env.JWT_SECRET, { expiresIn: '7d' });

  return sendSuccess(res, { token, user });
};