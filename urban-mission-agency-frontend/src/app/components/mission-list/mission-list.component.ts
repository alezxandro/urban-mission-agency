import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { MissionService } from '../../services/mission.service';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MdbFormsModule } from 'mdb-angular-ui-kit/forms';
import { MdbRippleModule } from 'mdb-angular-ui-kit/ripple';
import { Subject, Subscription } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { AuthService } from '../../services/auth.service';
import { ProofService } from '../../services/proof.service';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-mission-list',
  standalone: true,
  imports: [RouterLink, CommonModule, FormsModule, MdbFormsModule, MdbRippleModule],
  templateUrl: './mission-list.component.html',
  styleUrl: './mission-list.component.scss',
})
export class MissionListComponent implements OnInit, OnDestroy {
  missionService = inject(MissionService);
  authService = inject(AuthService);
  proofService = inject(ProofService);
  http = inject(HttpClient);

  missions: any[] = [];
  currentUserId: number | null = null;
  isModerator = false;
  pendingProofsByMission = new Map<number, number>();
  
  comuni: any[] = [];
  
  category: string = '';
  searchQuery: string = '';
  cityInput: string = '';
  cities: string[] = [];
  minPoints: number | undefined;
  maxPoints: number | undefined;

  private filterSubject = new Subject<void>();
  private filterSubscription!: Subscription;

  private userSub!: Subscription;
  private hasInitializedCity = false;

  ngOnInit() {
    this.http.get<any[]>('/assets/comuni.json').subscribe({
      next: (data) => this.comuni = data,
      error: (err) => console.error('Errore nel caricamento di comuni.json', err)
    });

    this.userSub = this.authService.currentUser$.subscribe(user => {
      this.currentUserId = user ? user.id : null;
      this.isModerator = this.authService.isModerator(user);

      if (user) {
        this.loadPendingProofs();
      } else {
        this.pendingProofsByMission.clear();
      }

      if (user && user.city && !this.hasInitializedCity) {
        this.cities = [user.city];
        this.hasInitializedCity = true;
        this.loadMissions();
      }
    });

    this.filterSubscription = this.filterSubject.pipe(
      debounceTime(300)
    ).subscribe(() => {
      this.loadMissions();
    });

    this.loadMissions();
  }

  ngOnDestroy() {
    this.userSub?.unsubscribe();
    this.filterSubscription?.unsubscribe();
  }

  onFilterChange() {
    this.filterSubject.next();
  }

  loadMissions() {
    this.missionService.getAllMissions(
      undefined, 
      undefined, 
      undefined, 
      this.category,
      this.searchQuery,
      this.cities.length > 0 ? this.cities.join(',') : undefined,
      this.minPoints,
      this.maxPoints
    ).subscribe({
      next: (data) => {
        this.missions = data;
      },
      error: () => console.error('Errore nel caricamento delle missioni')
    });
  }

  resetFilters() {
    this.category = '';
    this.searchQuery = '';
    this.cityInput = '';
    this.cities = [];
    this.minPoints = undefined;
    this.maxPoints = undefined;
    this.loadMissions();
  }

  addCity() {
    const val = this.cityInput.trim();
    if (val && !this.cities.includes(val)) {
      this.cities.push(val);
      this.loadMissions();
    }
    this.cityInput = '';
  }

  removeCity(index: number) {
    this.cities.splice(index, 1);
    this.loadMissions();
  }

  loadPendingProofs() {
    this.proofService.getProofs().subscribe({
      next: (proofs) => {
        const map = new Map<number, number>();
        proofs
          .filter((p) => p.status === 'submitted')
          .forEach((p) => map.set(p.mission_id, (map.get(p.mission_id) || 0) + 1));
        this.pendingProofsByMission = map;
      },
      error: () => console.error('Errore nel caricamento delle prove in attesa'),
    });
  }

  getPendingCount(missionId: number): number {
    return this.pendingProofsByMission.get(missionId) || 0;
  }

  isMissionCreator(mission: { creator_id: number }): boolean {
    return mission.creator_id === this.currentUserId;
  }

  showReviewButton(mission: { creator_id: number; id: number }): boolean {
    if (this.isMissionCreator(mission)) {
      return true;
    }
    return this.isModerator && this.getPendingCount(mission.id) > 0;
  }

  reviewButtonLabel(mission: { creator_id: number }): string {
    if (this.isModerator && !this.isMissionCreator(mission)) {
      return 'Valuta prove';
    }
    return 'Mostra prove';
  }
}
