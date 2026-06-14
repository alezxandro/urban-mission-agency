import { Router } from 'express';
import { getAllMissions, getMissionById, createMission } from '../controllers/missions.controller';
import { requireAuth } from '../middlewares/auth.middleware';

const router = Router();

router.get('/', requireAuth, getAllMissions);
router.get('/:id', requireAuth, getMissionById);
router.post('/', requireAuth, createMission);

export default router;
