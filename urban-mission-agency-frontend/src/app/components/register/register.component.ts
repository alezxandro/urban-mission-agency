import { Component, inject, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { MdbFormsModule } from 'mdb-angular-ui-kit/forms';
import { MdbRippleModule } from 'mdb-angular-ui-kit/ripple';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, MdbFormsModule, MdbRippleModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss',
})
export class RegisterComponent implements OnInit {
  authService = inject(AuthService);
  router = inject(Router);
  http = inject(HttpClient);

  username = '';
  password = '';
  city = '';
  bio = '';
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

    const credentials = {
      username: this.username,
      password: this.password,
      city: this.city || undefined,
      bio: this.bio || undefined,
    };

    this.authService.register(credentials).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (err) => {
        this.errorMessage = err.error?.message || 'Errore durante la registrazione. Riprova.';
      },
    });
  }
}
