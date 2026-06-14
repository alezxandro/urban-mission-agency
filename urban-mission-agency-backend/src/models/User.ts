export interface User {
  id: number;
  username: string;
  password: string;
  total_score: number;
  role: 'user' | 'moderator';
  city?: string;
  bio?: string;
}

export type NewUser = Omit<User, 'id' | 'total_score' | 'role'>;
