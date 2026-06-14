import { Request, Response } from 'express';
import { ProofService } from '../services/proof.service';
import { handleControllerError } from '../utils/handleControllerError';

export async function getProofs(req: Request, res: Response): Promise<void> {
  try {
    const filters: { mission_id?: number; user_id?: number } = {};

    if (req.query['mission_id']) {
      filters.mission_id = Number(req.query['mission_id']);
    }

    if (req.query['user_id']) {
      filters.user_id = Number(req.query['user_id']);
    }

    const proofs = await ProofService.findAll(filters);
    res.json(proofs);
  } catch (err) {
    handleControllerError(err, res);
  }
}

export async function acceptProof(req: Request, res: Response): Promise<void> {
  try {
    const mission_id = Number(req.body['mission_id']);
    const created = await ProofService.accept(mission_id, req.session.userId!);
    res.status(201).json(created);
  } catch (err) {
    handleControllerError(err, res);
  }
}

export async function submitProof(req: Request, res: Response): Promise<void> {
  try {
    const proof_text = req.body['proof_text'] as string | undefined;
    const mission_id = Number(req.body['mission_id']);
    const photo_path: string | null = req.file ? req.file.filename : null;

    const updated = await ProofService.submit(mission_id, req.session.userId!, proof_text, photo_path);
    res.status(200).json(updated);
  } catch (err) {
    handleControllerError(err, res);
  }
}

export async function updateProofStatus(req: Request, res: Response): Promise<void> {
  try {
    const proofId = Number(req.params['id']);
    const { status } = req.body as { status?: string };
    const updated = await ProofService.updateStatus(proofId, status ?? '', req.session.userId!);
    res.json(updated);
  } catch (err) {
    handleControllerError(err, res);
  }
}
