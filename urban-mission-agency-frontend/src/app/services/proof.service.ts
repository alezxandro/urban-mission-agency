import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../core/api.config';

@Injectable({
  providedIn: 'root'
})
export class ProofService {
  private http = inject(HttpClient);
  private apiUrl = `${API_URL}/proofs`;

  getProofs(missionId?: number | string): Observable<any[]> {
    let params = new HttpParams();
    if (missionId) {
      params = params.set('mission_id', missionId);
    }
    return this.http.get<any[]>(this.apiUrl, { params });
  }

  getProofsByUser(userId: number | string): Observable<any[]> {
    const params = new HttpParams().set('user_id', userId);
    return this.http.get<any[]>(this.apiUrl, { params });
  }

  submitProof(formData: FormData): Observable<any> {
    return this.http.post<any>(this.apiUrl, formData);
  }

  acceptMission(missionId: number | string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/accept`, { mission_id: missionId });
  }

  updateProofStatus(proofId: string, statusData: any): Observable<any> {
    return this.http.patch<any>(`${this.apiUrl}/${proofId}/status`, statusData);
  }
}
