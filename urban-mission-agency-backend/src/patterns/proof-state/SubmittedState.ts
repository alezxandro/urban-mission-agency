import { ProofState } from './ProofState';
import { MESSAGES } from '../../utils/messages';

export class SubmittedState implements ProofState {
  accept(): void {
    throw new Error(MESSAGES.proofs.alreadyInteracted);
  }

  submit(): void {
    throw new Error(MESSAGES.proofs.alreadySubmitted);
  }

  approve(): void {}

  reject(): void {}
}
