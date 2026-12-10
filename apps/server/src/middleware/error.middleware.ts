import { Request, Response, NextFunction } from 'express';
import { sendError } from '../utils/response.util';

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  console.error(err.stack);
  sendError(res, err.message || 'Internal Server Error', 'SERVER_ERROR', 500);
};