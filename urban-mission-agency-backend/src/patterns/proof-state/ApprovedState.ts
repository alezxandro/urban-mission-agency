import { ProofState } from './ProofState';
import { MESSAGES } from '../../utils/messages';

export class ApprovedState implements ProofState {
  accept(): void {
    throw new Error(MESSAGES.proofs.alreadyCompleted);
  }

  submit(): void {
    throw new Error(MESSAGES.proofs.alreadyCompleted);
  }

  approve(): void {}

  reject(): void {}
}
