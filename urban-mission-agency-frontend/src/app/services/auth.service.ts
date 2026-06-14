import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { switchMap, tap } from 'rxjs/operators';
import { API_URL } from '../core/api.config';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = API_URL;

  private currentUserSubject = new BehaviorSubject<any>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  login(credentials: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/login`, credentials).pipe(
      switchMap(() => this.getMe())
    );
  }

  register(userData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/register`, userData).pipe(
      switchMap(() => this.getMe())
    );
  }

  logout(): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/logout`, {}).pipe(
      tap(() => this.clearAuth())
    );
  }

  clearAuth(): void {
    this.currentUserSubject.next(null);
  }

  getMe(): Observable<any> {
    return this.http.get(`${this.apiUrl}/users/me`).pipe(
      tap(user => this.currentUserSubject.next(user))
    );
  }

  updateMe(data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/users/me`, data).pipe(
      tap((updatedUser) => this.currentUserSubject.next(updatedUser))
    );
  }

  getLeaderboard(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/users/leaderboard`);
  }

  getMyRank(): Observable<{ rank: number }> {
    return this.http.get<{ rank: number }>(`${this.apiUrl}/users/me/rank`);
  }

  getMyBadges(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/users/me/badges`);
  }

  getMyBadgeProgress(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/badges/progress`);
  }

  getUserProfile(userId: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/users/${userId}/profile`);
  }

  isModerator(user: { role?: string } | null | undefined): boolean {
    return user?.role === 'moderator' || user?.role === 'admin';
  }
}
