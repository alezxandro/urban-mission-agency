import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../core/api.config';

@Injectable({
  providedIn: 'root'
})
export class MissionService {
  private http = inject(HttpClient);
  private apiUrl = `${API_URL}/missions`;

  getAllMissions(
    lat?: number, 
    lng?: number, 
    radius?: number, 
    category?: string,
    search?: string,
    city?: string,
    minPoints?: number,
    maxPoints?: number
  ): Observable<any[]> {
    let params = new HttpParams();
    if (lat !== undefined) params = params.set('lat', lat);
    if (lng !== undefined) params = params.set('lng', lng);
    if (radius !== undefined) params = params.set('radius', radius);
    if (category) params = params.set('category', category);
    if (search) params = params.set('search', search);
    if (city) params = params.set('city', city);
    if (minPoints !== undefined) params = params.set('min_points', minPoints);
    if (maxPoints !== undefined) params = params.set('max_points', maxPoints);
    
    return this.http.get<any[]>(this.apiUrl, { params });
  }

  getMissionById(id: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  createMission(missionData: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, missionData);
  }
}
