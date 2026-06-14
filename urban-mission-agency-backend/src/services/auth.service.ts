import bcrypt from 'bcrypt';
import db from '../db';
import { NewUser, User } from '../models/User';
import { AppError } from '../utils/errors';
import { MESSAGES } from '../utils/messages';

const SALT_ROUNDS = 10;

export interface AuthResult {
  id: number;
  username: string;
}

export class AuthService {
  static async register(data: Partial<NewUser>): Promise<AuthResult> {
    const { username, password, city, bio } = data;

    if (!username || !password) {
      throw new AppError(400, MESSAGES.auth.fieldsRequired);
    }

    const existing = await db<User>('users').where({ username }).first();
    if (existing) {
      throw new AppError(409, MESSAGES.auth.usernameTaken);
    }

    const hashed = await bcrypt.hash(password, SALT_ROUNDS);
    const [id] = await db<User>('users').insert({
      username,
      password: hashed,
      city: city || undefined,
      bio: bio || undefined,
    });

    return { id, username };
  }

  static async login(data: Partial<NewUser>): Promise<AuthResult> {
    const { username, password } = data;

    if (!username || !password) {
      throw new AppError(400, MESSAGES.auth.fieldsRequired);
    }

    const user = await db<User>('users').where({ username }).first();
    if (!user) {
      throw new AppError(401, MESSAGES.auth.invalidCredentials);
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      throw new AppError(401, MESSAGES.auth.invalidCredentials);
    }

    return { id: user.id, username: user.username };
  }
}
