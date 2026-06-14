import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { MissionService } from '../../services/mission.service';
import { ProofService } from '../../services/proof.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { MdbTabsModule } from 'mdb-angular-ui-kit/tabs';
import { MdbFormsModule } from 'mdb-angular-ui-kit/forms';
import { MdbRippleModule } from 'mdb-angular-ui-kit/ripple';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { UPLOADS_URL } from '../../core/api.config';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, MdbTabsModule, MdbFormsModule, MdbRippleModule, RouterLink, FormsModule],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss',
})
export class ProfileComponent implements OnInit, OnDestroy {
  authService = inject(AuthService);
  missionService = inject(MissionService);
  proofService = inject(ProofService);
  http = inject(HttpClient);

  currentUser: any;
  myMissions: any[] = [];
  myProofs: any[] = [];
  myRank?: number;
  badgeProgress: any[] = [];
  uploadsUrl = UPLOADS_URL;

  isEditing = false;
  editData = { username: '', bio: '', city: '' };
  saveError = '';
  comuni: any[] = [];

  private userSub!: Subscription;

  ngOnInit() {
    this.http.get<any[]>('/assets/comuni.json').subscribe({
      next: (data) => (this.comuni = data),
      error: (err) => console.error('Errore nel caricamento di comuni.json', err),
    });

    this.userSub = this.authService.currentUser$.subscribe((user) => {
      if (user) {
        this.currentUser = user;
        this.loadMyMissions();
        this.loadMyProofs();
        this.loadMyRank();
        this.loadMyBadges();
      }
    });
  }

  ngOnDestroy() {
    this.userSub?.unsubscribe();
  }

  get userInitial(): string {
    return (this.currentUser?.username?.charAt(0) || '?').toUpperCase();
  }

  get approvedProofsCount(): number {
    return this.myProofs.filter((p) => p.status === 'approved').length;
  }

  get earnedBadgesCount(): number {
    return this.badgeProgress.filter((b) => b.is_completed).length;
  }

  toggleEdit() {
    this.isEditing = !this.isEditing;
    this.saveError = '';
    if (this.isEditing) {
      this.editData = {
        username: this.currentUser.username || '',
        bio: this.currentUser.bio || '',
        city: this.currentUser.city || '',
      };
    }
  }

  saveProfile() {
    this.saveError = '';

    if (this.editData.city && this.editData.city.trim() !== '') {
      const isValid = this.comuni.some(
        (c) => c.nome.toLowerCase() === this.editData.city.trim().toLowerCase(),
      );
      if (!isValid && this.comuni.length > 0) {
        this.saveError = 'Seleziona un comune italiano valido dalla lista.';
        return;
      }
    }

    this.authService.updateMe(this.editData).subscribe({
      next: (updatedUser) => {
        this.currentUser = updatedUser;
        this.isEditing = false;
      },
      error: (err) => {
        this.saveError = err.error?.message || 'Errore durante il salvataggio del profilo.';
      },
    });
  }

  loadMyRank() {
    this.authService.getMyRank().subscribe({
      next: (res) => (this.myRank = res.rank),
    });
  }

  loadMyBadges() {
    this.authService.getMyBadgeProgress().subscribe({
      next: (progress) => (this.badgeProgress = progress),
      error: () => console.error('Errore nel caricamento del progresso badge'),
    });
  }

  loadMyMissions() {
    this.missionService.getAllMissions().subscribe({
      next: (missions) => {
        this.myMissions = missions.filter((m: any) => m.creator_id === this.currentUser.id);
      },
    });
  }

  loadMyProofs() {
    this.proofService.getProofsByUser(this.currentUser.id).subscribe({
      next: (proofs) => {
        this.myProofs = proofs;
      },
    });
  }

  proofStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      accepted: 'Accettata',
      submitted: 'In valutazione',
      approved: 'Approvata',
      rejected: 'Rifiutata',
    };
    return labels[status] || status;
  }

  proofStatusClass(status: string): string {
    const classes: Record<string, string> = {
      accepted: 'bg-primary-subtle text-primary',
      submitted: 'bg-warning-subtle text-warning-emphasis',
      approved: 'bg-success-subtle text-success',
      rejected: 'bg-danger-subtle text-danger',
    };
    return classes[status] || 'bg-secondary-subtle text-secondary';
  }
}
