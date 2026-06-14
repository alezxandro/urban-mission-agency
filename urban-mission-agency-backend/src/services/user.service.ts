import db from '../db';
import { User } from '../models/User';
import { AppError } from '../utils/errors';
import { MESSAGES } from '../utils/messages';

export interface UpdateProfileData {
  bio?: string;
  city?: string;
  username?: string;
}

export interface PublicProfile extends Pick<User, 'id' | 'username' | 'total_score' | 'city' | 'bio'> {
  completed_missions_count: number;
  badges: unknown[];
  rank: number;
}

export class UserService {
  static async getById(userId: number) {
    const user = await db<User>('users')
      .where({ id: userId })
      .select('id', 'username', 'total_score', 'city', 'bio', 'role')
      .first();

    if (!user) {
      throw new AppError(404, MESSAGES.users.notFound);
    }

    return user;
  }

  static async updateProfile(userId: number, data: UpdateProfileData) {
    const { bio, city, username } = data;

    if (username) {
      const taken = await db<User>('users')
        .where({ username })
        .whereNot('id', userId)
        .first();
      if (taken) {
        throw new AppError(409, MESSAGES.auth.usernameTaken);
      }
    }

    await db('users').where({ id: userId }).update({ bio, city, username });

    return this.getById(userId);
  }

  static async getLeaderboard() {
    return db<User>('users')
      .select('id', 'username', 'total_score')
      .orderBy('total_score', 'desc')
      .limit(10);
  }

  static async getRank(userId: number): Promise<number> {
    const user = await db<User>('users').where({ id: userId }).first();
    if (!user) {
      throw new AppError(404, MESSAGES.users.notFound);
    }

    const result = (await db('users')
      .where('total_score', '>', user.total_score)
      .count('* as count')
      .first()) as { count: string | number } | undefined;

    return Number(result?.count || 0) + 1;
  }

  static async getBadges(userId: number) {
    return db('user_badges').where({ user_id: userId }).orderBy('earned_at', 'desc');
  }

  static async getPublicProfile(userId: string | string[] | number): Promise<PublicProfile> {
    const id = Array.isArray(userId) ? userId[0] : userId;
    const user = await db<User>('users')
      .where({ id })
      .select('id', 'username', 'total_score', 'city', 'bio')
      .first();

    if (!user) {
      throw new AppError(404, MESSAGES.users.notFound);
    }

    const result = (await db('proofs')
      .where({ user_id: id, status: 'approved' })
      .count('* as count')
      .first()) as { count: string | number } | undefined;

    const completed_missions_count = Number(result?.count || 0);
    const badges = await this.getBadges(Number(id));
    const rank = await this.getRank(Number(id));

    return {
      ...user,
      completed_missions_count,
      badges,
      rank,
    };
  }
}
