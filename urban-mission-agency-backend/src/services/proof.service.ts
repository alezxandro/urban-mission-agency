import db from '../db';
import { Mission } from '../models/Mission';
import { Proof, ProofStatus } from '../models/Proof';
import { User } from '../models/User';
import { getProofState } from '../patterns/proof-state/proofStateFactory';
import { BadgeService } from './badge.service';
import { AppError } from '../utils/errors';
import { MESSAGES } from '../utils/messages';
import { isModeratorRole } from '../utils/roles';

const VALID_STATUSES: ProofStatus[] = ['accepted', 'submitted', 'approved', 'rejected'];

export interface ProofFilters {
  mission_id?: number;
  user_id?: number;
}

function assertMissionOpen(mission: Mission): void {
  if (mission.status === 'closed') {
    throw new AppError(400, MESSAGES.proofs.missionClosed);
  }
}

function runProofStateAction(action: () => void): void {
  try {
    action();
  } catch (err: unknown) {
    if (err instanceof AppError) {
      throw err;
    }
    if (err instanceof Error) {
      throw new AppError(400, err.message);
    }
    throw err;
  }
}

export class ProofService {
  static async findAll(filters: ProofFilters = {}) {
    const query = db('proofs')
      .leftJoin('users', 'proofs.user_id', 'users.id')
      .select('proofs.*', 'users.username');

    if (filters.mission_id !== undefined) {
      if (isNaN(filters.mission_id)) {
        throw new AppError(400, MESSAGES.proofs.missionIdNumber);
      }
      query.where({ 'proofs.mission_id': filters.mission_id });
    }

    if (filters.user_id !== undefined) {
      if (isNaN(filters.user_id)) {
        throw new AppError(400, MESSAGES.proofs.userIdNumber);
      }
      query.where({ 'proofs.user_id': filters.user_id });
    }

    return query;
  }

  static async accept(missionId: number, userId: number) {
    if (isNaN(missionId)) {
      throw new AppError(400, MESSAGES.proofs.missionIdRequired);
    }

    const mission = await db<Mission>('missions').where({ id: missionId }).first();
    if (!mission) {
      throw new AppError(404, MESSAGES.missions.notFound);
    }

    const userProof = await db<Proof>('proofs')
      .where({ mission_id: missionId, user_id: userId })
      .first();

    runProofStateAction(() => {
      assertMissionOpen(mission);
      getProofState(userProof?.status).accept();
    });

    let proofId: number;

    if (userProof?.status === 'rejected') {
      await db<Proof>('proofs').where({ id: userProof.id }).update({
        proof_text: null,
        photo_path: null,
        status: 'accepted',
        updated_at: new Date().toISOString(),
      });
      proofId = userProof.id;
    } else {
      [proofId] = await db<Proof>('proofs').insert({
        proof_text: null,
        mission_id: missionId,
        user_id: userId,
        photo_path: null,
        status: 'accepted',
        created_at: new Date().toISOString(),
      });
    }

    const created = await db<Proof>('proofs').where({ id: proofId }).first();
    return created!;
  }

  static async submit(
    missionId: number,
    userId: number,
    proofText: string | undefined,
    photoPath: string | null
  ) {
    if (!proofText || isNaN(missionId)) {
      throw new AppError(400, MESSAGES.proofs.fieldsRequired);
    }

    const mission = await db<Mission>('missions').where({ id: missionId }).first();
    if (!mission) {
      throw new AppError(404, MESSAGES.missions.notFound);
    }

    if (mission.proof_type === 'PHOTO' && !photoPath) {
      throw new AppError(400, MESSAGES.proofs.photoRequired);
    }

    const existing = await db<Proof>('proofs')
      .where({ mission_id: missionId, user_id: userId })
      .first();

    runProofStateAction(() => {
      assertMissionOpen(mission);
      getProofState(existing?.status).submit();
    });

    if (!existing || existing.status !== 'accepted') {
      throw new AppError(400, MESSAGES.proofs.mustAcceptFirst);
    }

    await db<Proof>('proofs').where({ id: existing.id }).update({
      proof_text: proofText,
      photo_path: photoPath,
      status: 'submitted',
      updated_at: new Date().toISOString(),
    });

    const updated = await db<Proof>('proofs').where({ id: existing.id }).first();
    return updated!;
  }

  static async updateStatus(proofId: number, status: string, actorUserId: number) {
    if (isNaN(proofId)) {
      throw new AppError(400, MESSAGES.proofs.invalidProofId);
    }

    if (!status || !VALID_STATUSES.includes(status as ProofStatus)) {
      throw new AppError(400, MESSAGES.proofs.statusMustBeOneOf(VALID_STATUSES));
    }

    const proof = await db<Proof>('proofs').where({ id: proofId }).first();
    if (!proof) {
      throw new AppError(404, MESSAGES.proofs.proofNotFound);
    }

    const mission = await db<Mission>('missions').where({ id: proof.mission_id }).first();
    if (!mission) {
      throw new AppError(404, MESSAGES.proofs.associatedMissionNotFound);
    }

    const currentUser = await db<User>('users').where({ id: actorUserId }).first();
    if (mission.creator_id !== actorUserId && !isModeratorRole(currentUser?.role)) {
      throw new AppError(403, MESSAGES.proofs.forbidden);
    }

    const previousStatus = proof.status;
    const newStatus = status as ProofStatus;

    if (newStatus !== previousStatus) {
      runProofStateAction(() => {
        if (newStatus === 'approved') {
          getProofState(previousStatus).approve();
        } else if (newStatus === 'rejected') {
          getProofState(previousStatus).reject();
        } else {
          throw new AppError(400, MESSAGES.proofs.invalidTransition);
        }
      });
    }

    await db.transaction(async (trx) => {
      await trx<Proof>('proofs').where({ id: proofId }).update({ status: newStatus });

      if (newStatus === 'approved' && previousStatus !== 'approved') {
        await trx<User>('users')
          .where({ id: proof.user_id })
          .increment('total_score', mission.reward_points);

        await BadgeService.checkProofBadges(proof.user_id, proof.mission_id, trx);
      }

      if (previousStatus === 'approved' && newStatus !== 'approved') {
        await trx<User>('users')
          .where({ id: proof.user_id })
          .decrement('total_score', mission.reward_points);
      }
    });

    const updated = await db<Proof>('proofs').where({ id: proofId }).first();
    return updated!;
  }
}
