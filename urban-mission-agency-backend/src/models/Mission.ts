export type MissionStatus = 'available' | 'closed';

export interface Mission {
  id: number;
  title: string;
  description: string;
  reward_points: number;
  creator_id: number;
  category: string;
  created_at: string;
  status: MissionStatus;
  deadline?: string | null;
  city?: string | null;
  location_details?: string | null;
  proof_type?: string;
  creator_username?: string;
}

export type NewMission = Omit<Mission, 'id' | 'created_at' | 'status'>;
