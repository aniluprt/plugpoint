import { Request, Response } from 'express';
import db from '../config/db';
import { sendSuccess, sendError } from '../utils/response.util';

export const getMe = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const profile = db.prepare('SELECT * FROM users WHERE id = ?').get(user.userId) as any;

    if (!profile) {
      return sendError(res, 'User not found', 'NOT_FOUND', 404);
    }

    return sendSuccess(res, {
      id: profile.id,
      phone: profile.phone,
      fullName: profile.full_name,
      kycStatus: profile.kyc_status,
      preferredLanguage: profile.preferred_language,
      createdAt: profile.created_at,
    });
  } catch (error: any) {
    return sendError(res, error.message, 'SERVER_ERROR', 500);
  }
};

export const updateMe = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const { fullName, preferredLanguage } = req.body;

    const updates: string[] = [];
    const values: any[] = [];

    if (fullName !== undefined) {
      updates.push('full_name = ?');
      values.push(fullName);
    }
    if (preferredLanguage !== undefined) {
      updates.push('preferred_language = ?');
      values.push(preferredLanguage);
    }

    if (updates.length === 0) {
      return sendError(res, 'No valid fields to update', 'VAL_001', 400);
    }

    values.push(user.userId);
    const query = `UPDATE users SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`;
    db.prepare(query).run(...values);

    const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(user.userId) as any;
    return sendSuccess(res, {
      id: updated.id,
      phone: updated.phone,
      fullName: updated.full_name,
      kycStatus: updated.kyc_status,
      preferredLanguage: updated.preferred_language,
      createdAt: updated.created_at,
      updatedAt: updated.updated_at,
    });
  } catch (error: any) {
    return sendError(res, error.message, 'SERVER_ERROR', 500);
  }
};

export const submitKyc = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const { documentType, documentUrl } = req.body;

    if (!['CITIZENSHIP', 'DRIVING_LICENSE'].includes(documentType)) {
      return sendError(res, 'Invalid document type', 'VAL_001', 400);
    }

    db.prepare(
      'UPDATE users SET kyc_doc_type = ?, kyc_doc_url = ?, kyc_status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?'
    ).run(documentType, documentUrl || null, 'PENDING', user.userId);

    return sendSuccess(res, { message: 'KYC submitted. Awaiting verification.' });
  } catch (error: any) {
    return sendError(res, error.message, 'SERVER_ERROR', 500);
  }
};