import { Component, inject, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { CommonModule } from '@angular/common';

import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-leaderboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './leaderboard.component.html',
  styleUrl: './leaderboard.component.scss',
})
export class LeaderboardComponent implements OnInit {
  authService = inject(AuthService);
  topUsers: any[] = [];

  ngOnInit() {
    this.authService.getLeaderboard().subscribe({
      next: (users) => this.topUsers = users,
      error: () => console.error('Errore caricamento classifica')
    });
  }
}
