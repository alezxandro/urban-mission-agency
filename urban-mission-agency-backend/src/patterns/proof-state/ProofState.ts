import { ProofStatus } from '../../models/Proof';

export interface ProofState {
  accept(): void;
  submit(): void;
  approve(): void;
  reject(): void;
}

export type ProofStateKey = ProofStatus | 'none';
