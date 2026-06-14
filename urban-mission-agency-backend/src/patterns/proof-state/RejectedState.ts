import { ProofState } from './ProofState';
import { MESSAGES } from '../../utils/messages';

export class RejectedState implements ProofState {
  accept(): void {}

  submit(): void {
    throw new Error(MESSAGES.proofs.mustAcceptFirst);
  }

  approve(): void {
    throw new Error(MESSAGES.proofs.invalidTransition);
  }

  reject(): void {
    throw new Error(MESSAGES.proofs.invalidTransition);
  }
}
