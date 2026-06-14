import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { MissionService } from '../../services/mission.service';
import { ProofService } from '../../services/proof.service';
import { forkJoin, Subscription } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit, OnDestroy {
  authService = inject(AuthService);
  missionService = inject(MissionService);
  proofService = inject(ProofService);

  currentUser: any;
  myAcceptedMissions: any[] = [];
  mySubmittedMissions: any[] = [];
  recentProofs: any[] = [];
  loading = true;

  private userSub!: Subscription;

  ngOnInit() {
    this.userSub = this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.currentUser = user;
        this.loadDashboardData();
      }
    });
  }

  ngOnDestroy() {
    this.userSub?.unsubscribe();
  }

  loadDashboardData() {
    forkJoin({
      allMissions: this.missionService.getAllMissions(),
      myProofs: this.proofService.getProofsByUser(this.currentUser.id),
      allProofs: this.proofService.getProofs(),
      myRank: this.authService.getMyRank()
    }).subscribe({
      next: ({ allMissions, myProofs, allProofs, myRank }) => {
        this.currentUser.rank = myRank.rank;
        const incaricoMissionIds = myProofs
          .filter(p => p.status === 'accepted')
          .map(p => p.mission_id);

        this.myAcceptedMissions = allMissions.filter(m => incaricoMissionIds.includes(m.id));

        const submittedProofs = myProofs
          .filter(p => ['submitted', 'approved', 'rejected'].includes(p.status));
        const submittedMissionIds = submittedProofs.map(p => p.mission_id);

        this.mySubmittedMissions = allMissions
          .filter(m => submittedMissionIds.includes(m.id))
          .map(m => {
            const proof = submittedProofs.find(p => p.mission_id === m.id);
            return { ...m, proof_status: proof?.status };
          });

        const myCreatedMissionIds = allMissions
          .filter(m => m.creator_id === this.currentUser.id)
          .map(m => m.id);

        let proofs = allProofs
          .filter(p => myCreatedMissionIds.includes(p.mission_id) && p.status === 'submitted')
          .sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime())
          .slice(0, 5);

        this.recentProofs = proofs.map(p => ({
          ...p,
          mission: allMissions.find(m => m.id === p.mission_id)
        }));

        this.loading = false;
      },
      error: (err) => {
        console.error('Errore nel caricamento della dashboard', err);
        this.loading = false;
      }
    });
  }
}
