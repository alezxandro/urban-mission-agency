export type ProofStatus = 'accepted' | 'submitted' | 'approved' | 'rejected';

export interface Proof {
  id: number;
  proof_text: string | null;
  user_id: number;
  mission_id: number;
  status: ProofStatus;
  photo_path: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export type NewProof = Omit<Proof, 'id' | 'status'>;
