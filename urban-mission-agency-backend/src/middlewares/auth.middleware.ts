import { Request, Response, NextFunction } from 'express';
import { MESSAGES } from '../utils/messages';

export function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (req.session?.userId) {
    next();
    return;
  }
  res.status(401).json({ message: MESSAGES.common.unauthorized });
}
