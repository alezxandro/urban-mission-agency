import { Component, inject, OnInit } from '@angular/core';
import { MissionService } from '../../services/mission.service';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

import { MdbFormsModule } from 'mdb-angular-ui-kit/forms';
import { MdbRippleModule } from 'mdb-angular-ui-kit/ripple';

@Component({
  selector: 'app-create-mission',
  standalone: true,
  imports: [FormsModule, MdbFormsModule, MdbRippleModule, RouterLink],
  templateUrl: './create-mission.component.html',
  styleUrl: './create-mission.component.scss',
})
export class CreateMissionComponent implements OnInit {
  missionService = inject(MissionService);
  router = inject(Router);
  http = inject(HttpClient);

  title = '';
  description = '';

  rewardPoints = 10;
  category = 'esplorazione';

  city = '';
  locationDetails = '';
  proofType = 'PHOTO';
  errorMessage = '';

  comuni: any[] = [];

  ngOnInit() {
    this.http.get<any[]>('/assets/comuni.json').subscribe({
      next: (data) => (this.comuni = data),
      error: (err) => console.error('Errore nel caricamento di comuni.json', err),
    });
  }

  onSubmit() {
    this.errorMessage = '';

    if (this.city && this.city.trim() !== '') {
      const isValid = this.comuni.some(
        (c) => c.nome.toLowerCase() === this.city.trim().toLowerCase(),
      );
      if (!isValid && this.comuni.length > 0) {
        this.errorMessage = 'Seleziona un comune italiano valido dalla lista.';
        return;
      }
    }

    const payload = {
      title: this.title,
      description: this.description,
      city: this.city,
      location_details: this.locationDetails,
      proof_type: this.proofType,
      reward_points: Number(this.rewardPoints),
      category: this.category,
    };

    this.missionService.createMission(payload).subscribe({
      next: () => this.router.navigate(['/missions']),
      error: (err) => console.error('Errore durante la creazione della missione'),
    });
  }
}
