import { Request, Response } from 'express';
import { UserService } from '../services/user.service';
import { handleControllerError } from '../utils/handleControllerError';

export async function getMe(req: Request, res: Response): Promise<void> {
  try {
    const user = await UserService.getById(req.session.userId!);
    res.json(user);
  } catch (err) {
    handleControllerError(err, res);
  }
}

export async function updateMe(req: Request, res: Response): Promise<void> {
  try {
    const updatedUser = await UserService.updateProfile(req.session.userId!, req.body);
    res.json(updatedUser);
  } catch (err) {
    handleControllerError(err, res);
  }
}

export async function getLeaderboard(req: Request, res: Response): Promise<void> {
  try {
    const topUsers = await UserService.getLeaderboard();
    res.json(topUsers);
  } catch (err) {
    handleControllerError(err, res);
  }
}

export async function getMyRank(req: Request, res: Response): Promise<void> {
  try {
    const rank = await UserService.getRank(req.session.userId!);
    res.json({ rank });
  } catch (err) {
    handleControllerError(err, res);
  }
}

export async function getMyBadges(req: Request, res: Response): Promise<void> {
  try {
    const badges = await UserService.getBadges(req.session.userId!);
    res.json(badges);
  } catch (err) {
    handleControllerError(err, res);
  }
}

export async function getUserProfile(req: Request, res: Response): Promise<void> {
  try {
    const profile = await UserService.getPublicProfile(req.params['id']!);
    res.json(profile);
  } catch (err) {
    handleControllerError(err, res);
  }
}
