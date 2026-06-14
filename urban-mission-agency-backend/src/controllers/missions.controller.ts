import { Request, Response } from 'express';
import { MissionService } from '../services/mission.service';
import { NewMission } from '../models/Mission';
import { handleControllerError } from '../utils/handleControllerError';

export async function getAllMissions(req: Request, res: Response): Promise<void> {
  try {
    const missions = await MissionService.findAll({
      city: req.query['city'] as string | undefined,
      category: req.query['category'] as string | undefined,
      search: req.query['search'] as string | undefined,
      min_points: req.query['min_points'] as string | undefined,
      max_points: req.query['max_points'] as string | undefined,
    });
    res.json(missions);
  } catch (err) {
    handleControllerError(err, res);
  }
}

export async function getMissionById(req: Request, res: Response): Promise<void> {
  try {
    const id = Number(req.params['id']);
    const mission = await MissionService.findById(id);
    res.json(mission);
  } catch (err) {
    handleControllerError(err, res);
  }
}

export async function createMission(req: Request, res: Response): Promise<void> {
  try {
    const created = await MissionService.create(
      req.session.userId!,
      req.body as Partial<Omit<NewMission, 'creator_id'>>
    );
    res.status(201).json(created);
  } catch (err) {
    handleControllerError(err, res);
  }
}
