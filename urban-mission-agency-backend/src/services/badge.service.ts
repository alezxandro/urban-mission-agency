import { Knex } from 'knex';
import db from '../db';
import { User } from '../models/User';

export interface BadgeDef {
  name: string;
  description: string;
  target: number;
  type: 'proof_count' | 'score' | 'photo_proof' | 'text_proof' | 'mission_created' | 'fast_completion';
}

export const BADGES: BadgeDef[] = [
  { name: 'Prima Missione Completata', description: 'Completa 1 missione', target: 1, type: 'proof_count' },
  { name: '5 Missioni!', description: 'Completa 5 missioni', target: 5, type: 'proof_count' },
  { name: 'Agente Operativo', description: 'Completa 10 missioni', target: 10, type: 'proof_count' },
  { name: 'Agente Speciale', description: 'Completa 25 missioni', target: 25, type: 'proof_count' },
  { name: 'Cacciatore di Taglie', description: 'Ottieni 1000 punti', target: 1000, type: 'score' },
  { name: 'Paparazzo', description: 'Completa 5 missioni fotografiche', target: 5, type: 'photo_proof' },
  { name: 'Rapportista', description: 'Completa 5 missioni testuali', target: 5, type: 'text_proof' },
  { name: 'Mente Maestra', description: 'Crea 1 missione', target: 1, type: 'mission_created' },
  { name: 'Architetto', description: 'Crea 5 missioni', target: 5, type: 'mission_created' },
  { name: 'Agente Flash', description: 'Completa una missione entro 30 minuti', target: 1, type: 'fast_completion' }
];

export class BadgeService {
  static async checkProofBadges(userId: number, missionId: number, trx?: Knex.Transaction) {
    const client = trx || db;

    const approvedCountResult = await client('proofs').where({ user_id: userId, status: 'approved' }).count('* as count').first();
    const count = Number(approvedCountResult?.count || 0);

    const userRow = await client<User>('users').where({ id: userId }).first();
    const score = userRow?.total_score || 0;

    const photoCountResult = await client('proofs')
      .join('missions', 'proofs.mission_id', 'missions.id')
      .where({ 'proofs.user_id': userId, 'proofs.status': 'approved', 'missions.proof_type': 'PHOTO' })
      .count('* as count').first();
    const photoCount = Number(photoCountResult?.count || 0);

    const textCountResult = await client('proofs')
      .join('missions', 'proofs.mission_id', 'missions.id')
      .where({ 'proofs.user_id': userId, 'proofs.status': 'approved', 'missions.proof_type': 'TEXT' })
      .count('* as count').first();
    const textCount = Number(textCountResult?.count || 0);

    let fastCompletion = 0;
    const proof = await client('proofs').where({ mission_id: missionId, user_id: userId, status: 'approved' }).first();
    if (proof && proof.created_at && proof.updated_at) {
      const created = new Date(proof.created_at).getTime();
      const updated = new Date(proof.updated_at).getTime();
      if ((updated - created) / (1000 * 60) <= 30) {
        fastCompletion = 1;
      }
    }

    const metrics = {
      proof_count: count,
      score: score,
      photo_proof: photoCount,
      text_proof: textCount,
      fast_completion: fastCompletion
    };

    await this.awardEligibleBadges(userId, metrics, client);
  }

  static async checkMissionCreationBadges(userId: number) {
    const createdCountResult = await db('missions').where({ creator_id: userId }).count('* as count').first();
    const count = Number(createdCountResult?.count || 0);

    await this.awardEligibleBadges(userId, { mission_created: count }, db);
  }

  private static async awardEligibleBadges(userId: number, metrics: Record<string, number>, client: Knex | Knex.Transaction) {
    const existingBadges = await client('user_badges').where({ user_id: userId });
    const existingNames = new Set(existingBadges.map(b => b.badge_name));

    for (const badge of BADGES) {
      if (existingNames.has(badge.name)) continue;

      const metricValue = metrics[badge.type];
      if (metricValue !== undefined && metricValue >= badge.target) {
        await client('user_badges').insert({ user_id: userId, badge_name: badge.name });
      }
    }
  }

  static async getBadgeProgress(userId: number) {
    const approvedCountResult = await db('proofs').where({ user_id: userId, status: 'approved' }).count('* as count').first();
    const proof_count = Number(approvedCountResult?.count || 0);

    const userRow = await db<User>('users').where({ id: userId }).first();
    const score = userRow?.total_score || 0;

    const photoCountResult = await db('proofs')
      .join('missions', 'proofs.mission_id', 'missions.id')
      .where({ 'proofs.user_id': userId, 'proofs.status': 'approved', 'missions.proof_type': 'PHOTO' })
      .count('* as count').first();
    const photo_proof = Number(photoCountResult?.count || 0);

    const textCountResult = await db('proofs')
      .join('missions', 'proofs.mission_id', 'missions.id')
      .where({ 'proofs.user_id': userId, 'proofs.status': 'approved', 'missions.proof_type': 'TEXT' })
      .count('* as count').first();
    const text_proof = Number(textCountResult?.count || 0);

    const createdCountResult = await db('missions').where({ creator_id: userId }).count('* as count').first();
    const mission_created = Number(createdCountResult?.count || 0);

    const hasFastBadge = await db('user_badges').where({ user_id: userId, badge_name: 'Agente Flash' }).first();
    const fast_completion = hasFastBadge ? 1 : 0;

    const metrics: Record<string, number> = {
      proof_count, score, photo_proof, text_proof, mission_created, fast_completion
    };

    const existingBadges = await db('user_badges').where({ user_id: userId });
    const existingNames = new Set(existingBadges.map(b => b.badge_name));

    return BADGES.map(badge => {
      const current_value = metrics[badge.type] || 0;
      return {
        badge_name: badge.name,
        description: badge.description,
        current_value: current_value > badge.target ? badge.target : current_value,
        target_value: badge.target,
        is_completed: existingNames.has(badge.name)
      };
    });
  }
}
