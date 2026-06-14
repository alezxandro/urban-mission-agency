import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { MESSAGES } from '../utils/messages';
import { handleControllerError } from '../utils/handleControllerError';
import { NewUser } from '../models/User';

export async function register(req: Request, res: Response): Promise<void> {
  try {
    const result = await AuthService.register(req.body as Partial<NewUser>);
    req.session.userId = result.id;
    res.status(201).json({
      message: MESSAGES.auth.registeredSuccess,
      userId: result.id,
      username: result.username,
    });
  } catch (err) {
    handleControllerError(err, res);
  }
}

export async function login(req: Request, res: Response): Promise<void> {
  try {
    const result = await AuthService.login(req.body as Partial<NewUser>);
    req.session.userId = result.id;
    res.json({
      message: MESSAGES.auth.loginSuccess,
      userId: result.id,
      username: result.username,
    });
  } catch (err) {
    handleControllerError(err, res);
  }
}

export async function logout(req: Request, res: Response): Promise<void> {
  req.session.destroy((err) => {
    if (err) {
      res.status(500).json({ message: MESSAGES.auth.destroySessionError });
      return;
    }
    res.clearCookie('connect.sid');
    res.json({ message: MESSAGES.auth.logoutSuccess });
  });
}
