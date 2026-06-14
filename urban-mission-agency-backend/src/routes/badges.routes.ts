import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.middleware';
import { getBadgeProgress } from '../controllers/badges.controller';

const router = Router();

router.get('/progress', requireAuth, getBadgeProgress);

export default router;
