import { Router } from 'express';
import { getProofs, submitProof, updateProofStatus, acceptProof } from '../controllers/proofs.controller';
import { requireAuth } from '../middlewares/auth.middleware';
import { upload } from '../middlewares/upload.middleware';

const router = Router();

router.get('/', requireAuth, getProofs);
router.post('/accept', requireAuth, acceptProof);
router.post('/', requireAuth, upload.single('photo'), submitProof);
router.patch('/:id/status', requireAuth, updateProofStatus);

export default router;
