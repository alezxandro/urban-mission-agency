import { ProofStatus } from '../../models/Proof';
import { ProofState, ProofStateKey } from './ProofState';
import { NoProofState } from './NoProofState';
import { AcceptedState } from './AcceptedState';
import { SubmittedState } from './SubmittedState';
import { ApprovedState } from './ApprovedState';
import { RejectedState } from './RejectedState';

export function getProofState(status: ProofStatus | null | undefined): ProofState {
  const key: ProofStateKey = status ?? 'none';

  switch (key) {
    case 'none':
      return new NoProofState();
    case 'accepted':
      return new AcceptedState();
    case 'submitted':
      return new SubmittedState();
    case 'approved':
      return new ApprovedState();
    case 'rejected':
      return new RejectedState();
  }
}
