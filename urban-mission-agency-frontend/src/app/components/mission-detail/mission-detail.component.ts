import { Component, inject, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MissionService } from '../../services/mission.service';
import { ProofService } from '../../services/proof.service';
import { AuthService } from '../../services/auth.service';
import { FormsModule } from '@angular/forms';
import { UPLOADS_URL } from '../../core/api.config';

import { MdbFormsModule } from 'mdb-angular-ui-kit/forms';
import { MdbRippleModule } from 'mdb-angular-ui-kit/ripple';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-mission-detail',
  standalone: true,
  imports: [FormsModule, MdbFormsModule, MdbRippleModule, RouterLink],
  templateUrl: './mission-detail.component.html',
  styleUrl: './mission-detail.component.scss',
})
export class MissionDetailComponent implements OnInit, OnDestroy {
  route = inject(ActivatedRoute);
  router = inject(Router);
  missionService = inject(MissionService);
  proofService = inject(ProofService);
  authService = inject(AuthService);
  cdr = inject(ChangeDetectorRef);

  mission: any;
  proofs: any[] = [];
  currentUser: any;
  isCreator = false;
  userProof: any = null;

  proofText = '';
  selectedFile: File | null = null;
  errorMessage = '';
  successMessage = '';
  uploadsUrl = UPLOADS_URL;

  private userSub!: Subscription;

  ngOnInit() {
    this.userSub = this.authService.currentUser$.subscribe((user) => {
      this.currentUser = user;
      if (user) {
        this.loadMission();
      }
    });
  }

  ngOnDestroy() {
    this.userSub?.unsubscribe();
  }

  loadMission() {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.router.navigate(['/404']);
      return;
    }

    this.missionService.getMissionById(id).subscribe({
      next: (mission) => {
        this.mission = mission;
        const isMod = this.authService.isModerator(this.currentUser);
        this.isCreator = (this.currentUser && this.currentUser.id === mission.creator_id) || isMod;

        this.cdr.detectChanges();

        if (this.isCreator) {
          this.loadProofs();
        }

        if (this.currentUser) {
          this.loadUserProof();
        }
      },
      error: (err: HttpErrorResponse) => {
        if (err.status === 401) {
          return;
        }
        console.error('Errore nel caricamento della missione');
        this.router.navigate(['/404']);
      },
    });
  }

  loadUserProof() {
    this.proofService.getProofsByUser(this.currentUser.id).subscribe({
      next: (proofs) => {
        this.userProof = proofs.find((p: any) => p.mission_id === this.mission.id) || null;
      },
      error: () => console.error("Errore nel caricamento della prova dell'utente"),
    });
  }

  acceptMission() {
    this.errorMessage = '';
    this.successMessage = '';
    this.proofService.acceptMission(this.mission.id).subscribe({
      next: (proof) => {
        this.userProof = proof;
        this.proofText = '';
        this.selectedFile = null;
        this.successMessage = 'Incarico accettato! Puoi inviare la tua prova.';
      },
      error: (err) => {
        this.errorMessage = err.error?.message || "Errore durante l'accettazione della missione.";
      },
    });
  }

  loadProofs() {
    this.proofService.getProofs(this.mission.id).subscribe({
      next: (proofs) => (this.proofs = proofs),
      error: () => console.error('Errore nel caricamento delle prove'),
    });
  }

  onFileSelected(event: any) {
    if (event.target.files.length > 0) {
      this.selectedFile = event.target.files[0];
    }
  }

  submitProof() {
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.proofText) {
      this.errorMessage = 'La descrizione della prova è obbligatoria.';
      return;
    }

    const formData = new FormData();
    formData.append('proof_text', this.proofText);
    formData.append('mission_id', this.mission.id.toString());

    if (this.selectedFile) {
      formData.append('photo', this.selectedFile);
    }

    this.proofService.submitProof(formData).subscribe({
      next: (updatedProof) => {
        this.successMessage = 'Prova inviata con successo!';
        this.userProof = updatedProof;
        this.proofText = '';
        this.selectedFile = null;
      },
      error: (err) => {
        this.errorMessage = err.error?.message || "Errore durante l'invio della prova.";
      },
    });
  }

  updateProofStatus(proofId: string, status: string) {
    this.proofService.updateProofStatus(proofId, { status }).subscribe({
      next: () => {
        this.loadProofs();
      },
      error: () => {
        this.errorMessage = "Errore durante l'aggiornamento dello stato.";
      },
    });
  }
}
