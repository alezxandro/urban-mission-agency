import { Router } from 'express';
import { getMe, getLeaderboard, getMyRank, getMyBadges, getUserProfile, updateMe } from '../controllers/users.controller';
import { requireAuth } from '../middlewares/auth.middleware';

const router = Router();

router.get('/leaderboard', requireAuth, getLeaderboard);
router.get('/:id/profile', requireAuth, getUserProfile);
router.get('/me', requireAuth, getMe);
router.put('/me', requireAuth, updateMe);
router.get('/me/rank', requireAuth, getMyRank);
router.get('/me/badges', requireAuth, getMyBadges);

export default router;
