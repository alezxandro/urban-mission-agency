import db from '../db';
import { Mission, NewMission } from '../models/Mission';
import { BadgeService } from './badge.service';
import { AppError } from '../utils/errors';
import { MESSAGES } from '../utils/messages';

export interface MissionFilters {
  city?: string | string[];
  category?: string;
  search?: string;
  min_points?: string | string[];
  max_points?: string | string[];
}

export class MissionService {
  private static withCreator() {
    return db<Mission>('missions')
      .leftJoin('users', 'missions.creator_id', 'users.id')
      .select('missions.*', 'users.username as creator_username');
  }

  static async findAll(filters: MissionFilters) {
    const { city, category, search, min_points, max_points } = filters;

    let query = MissionService.withCreator().orderBy('missions.created_at', 'desc');

    if (category) {
      query = query.where('missions.category', category);
    }

    if (city) {
      const cities = String(city)
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean);
      if (cities.length === 1) {
        query = query.where('missions.city', cities[0]);
      } else if (cities.length > 1) {
        query = query.whereIn('missions.city', cities);
      }
    }

    if (search) {
      const term = `%${String(search).trim()}%`;
      query = query.where(function () {
        this.where('missions.title', 'like', term).orWhere('missions.description', 'like', term);
      });
    }

    if (min_points !== undefined) {
      const min = Number(min_points);
      if (!isNaN(min)) {
        query = query.where('missions.reward_points', '>=', min);
      }
    }

    if (max_points !== undefined) {
      const max = Number(max_points);
      if (!isNaN(max)) {
        query = query.where('missions.reward_points', '<=', max);
      }
    }

    return query;
  }

  static async findById(id: number) {
    if (isNaN(id)) {
      throw new AppError(400, MESSAGES.missions.invalidId);
    }

    const mission = await MissionService.withCreator().where('missions.id', id).first();
    if (!mission) {
      throw new AppError(404, MESSAGES.missions.notFound);
    }

    return mission;
  }

  static async create(
    creatorId: number,
    data: Partial<Omit<NewMission, 'creator_id'>>
  ) {
    const { title, description, reward_points, category, city, location_details, proof_type } =
      data;

    if (!title || !description || reward_points === undefined) {
      throw new AppError(400, MESSAGES.missions.fieldsRequired);
    }

    const points = Number(reward_points);
    if (!Number.isInteger(points) || points <= 0) {
      throw new AppError(400, MESSAGES.missions.invalidRewardPoints);
    }

    const [id] = await db<Mission>('missions').insert({
      title,
      description,
      reward_points: points,
      category: category || 'esplorazione',
      creator_id: creatorId,
      city: city || null,
      location_details: location_details || null,
      proof_type: proof_type || 'PHOTO',
    });

    await BadgeService.checkMissionCreationBadges(creatorId);

    const created = await MissionService.withCreator().where('missions.id', id).first();
    return created!;
  }
}
