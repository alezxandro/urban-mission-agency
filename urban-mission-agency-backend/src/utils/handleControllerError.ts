import { Response } from 'express';
import { AppError } from './errors';
import { MESSAGES } from './messages';

export function handleControllerError(err: unknown, res: Response): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ message: err.message });
    return;
  }
  res.status(500).json({ message: MESSAGES.common.internalServerError, error: err });
}
