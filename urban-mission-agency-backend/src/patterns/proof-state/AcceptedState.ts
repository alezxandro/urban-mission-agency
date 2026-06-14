import { ProofState } from './ProofState';
import { MESSAGES } from '../../utils/messages';

export class AcceptedState implements ProofState {
  accept(): void {
    throw new Error(MESSAGES.proofs.alreadyInteracted);
  }

  submit(): void {}

  approve(): void {
    throw new Error(MESSAGES.proofs.mustBeSubmitted);
  }

  reject(): void {
    throw new Error(MESSAGES.proofs.mustBeSubmitted);
  }
}
