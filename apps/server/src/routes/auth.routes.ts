import { Router } from 'express';
import { sendOtp, verifyOtp } from '../controllers/auth.controller';
import { validate } from '../middleware/validate.middleware';
import { sendOtpSchema, verifyOtpSchema } from '../validators/auth.validator';

const router = Router();

router.post('/send-otp', validate(sendOtpSchema), sendOtp);
router.post('/verify-otp', validate(verifyOtpSchema), verifyOtp);

export default router;