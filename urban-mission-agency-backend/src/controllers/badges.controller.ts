import { Request, Response } from 'express';
import { BadgeService } from '../services/badge.service';
import { handleControllerError } from '../utils/handleControllerError';

export async function getBadgeProgress(req: Request, res: Response): Promise<void> {
  try {
    const progress = await BadgeService.getBadgeProgress(req.session.userId!);
    res.json(progress);
  } catch (err) {
    handleControllerError(err, res);
  }
}
