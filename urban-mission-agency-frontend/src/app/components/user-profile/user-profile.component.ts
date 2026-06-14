import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, RouterLink, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-user-profile',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './user-profile.component.html',
  styleUrl: './user-profile.component.scss',
})
export class UserProfileComponent implements OnInit {
  route = inject(ActivatedRoute);
  router = inject(Router);
  authService = inject(AuthService);

  profile: any = null;
  loading = true;
  error = false;

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const id = Number(params.get('id'));
      if (id) {
        this.loadProfile(id);
      } else {
        this.router.navigate(['/404']);
      }
    });
  }

  loadProfile(id: number) {
    this.loading = true;
    this.authService.getUserProfile(id).subscribe({
      next: (data) => {
        this.profile = data;
        if (this.profile.badges) {
          const BADGE_DEFINITIONS: Record<string, { icon: string, description: string }> = {
            'Prima Missione Completata': { icon: 'fa-check-circle', description: 'Ha completato 1 missione' },
            '5 Missioni!': { icon: 'fa-hands-helping', description: 'Ha completato 5 missioni' },
            'Agente Operativo': { icon: 'fa-user-secret', description: 'Ha completato 10 missioni' },
            'Agente Speciale': { icon: 'fa-user-shield', description: 'Ha completato 25 missioni' },
            'Cacciatore di Taglie': { icon: 'fa-sack-dollar', description: 'Ha ottenuto 1000 punti' },
            'Paparazzo': { icon: 'fa-camera', description: 'Ha completato 5 missioni fotografiche' },
            'Rapportista': { icon: 'fa-pen-fancy', description: 'Ha completato 5 missioni testuali' },
            'Mente Maestra': { icon: 'fa-brain', description: 'Ha creato 1 missione' },
            'Architetto': { icon: 'fa-building', description: 'Ha creato 5 missioni' },
            'Agente Flash': { icon: 'fa-bolt', description: 'Ha completato una missione entro 30 minuti' }
          };

          this.profile.badges = this.profile.badges.map((b: any) => ({
            ...b,
            icon: BADGE_DEFINITIONS[b.badge_name]?.icon || 'fa-medal',
            description: BADGE_DEFINITIONS[b.badge_name]?.description || 'Badge speciale'
          }));
        }

        this.loading = false;
      },
      error: (err: HttpErrorResponse) => {
        if (err.status === 401) {
          return;
        }
        console.error(err);
        this.router.navigate(['/404']);
      }
    });
  }
}
