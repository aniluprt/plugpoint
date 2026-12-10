import { z } from 'zod';

export const sendOtpSchema = z.object({
  phone: z.string().regex(/^\+977\d{10}$/, 'Phone must be a valid Nepali number (+977XXXXXXXXXX)'),
});

export const verifyOtpSchema = z.object({
  phone: z.string().regex(/^\+977\d{10}$/, 'Phone must be a valid Nepali number (+977XXXXXXXXXX)'),
  otp: z.string().length(6, 'OTP must be 6 digits'),
});