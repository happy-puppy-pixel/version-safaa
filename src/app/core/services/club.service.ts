import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ClubResponse {
  id: number;
  name: string;
  description: string;
  status: string;
  createdAt: string;
  validatedAt: string | null;
  boardMembers: unknown[];
  memberCount: number;
  contactEmail?: string;
  logoUrl?: string;
  primaryColor?: string;
  objectif?: string;
  activities?: string[];
  galleryImages?: Array<{ url: string; alt: string; }>;
  videos?: Array<{ title: string; description: string; thumbnail: string; url: string; }>;
  president?: { id: number; firstName: string; lastName: string; email: string; };
  events?: Array<{ id: number; title: string; startDate: string; }>;
  upcomingEvents?: number;
  totalMembers?: number;
  monthlyRevenue?: number;
  socialLinks?: { facebook?: string; instagram?: string; twitter?: string; linkedin?: string; };
  tags?: string[];
  category?: string;
  establishedDate?: string;
  isActive?: boolean;
}

@Injectable({ providedIn: 'root' })
export class ClubService {
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiUrl;

  getAll(status?: string): Observable<ClubResponse[]> {
    let params = new HttpParams();
    if (status) params = params.set('status', status);
    return this.http.get<ClubResponse[]>(`${this.api}/clubs`, { params });
  }

  getById(id: number): Observable<ClubResponse> {
    return this.http.get<ClubResponse>(`${this.api}/clubs/${id}`);
  }

  getByPresident(presidentId: number): Observable<ClubResponse[]> {
    return this.http.get<ClubResponse[]>(`${this.api}/clubs/by-president/${presidentId}`);
  }

  create(clubData: Partial<ClubResponse>): Observable<ClubResponse> {
    return this.http.post<ClubResponse>(`${this.api}/clubs`, clubData);
  }

  update(id: number, clubData: Partial<ClubResponse>): Observable<ClubResponse> {
    return this.http.put<ClubResponse>(`${this.api}/clubs/${id}`, clubData);
  }

  validateClub(id: number): Observable<ClubResponse> {
    return this.http.put<ClubResponse>(`${this.api}/clubs/${id}/validate`, {});
  }

  rejectClub(id: number, reason: string): Observable<any> {
    return this.http.put(`${this.api}/clubs/${id}/reject`, { reason });
  }

  // ✅ NOUVEAU : changer le statut (ACTIVE / INACTIVE)
  updateStatus(id: number, status: string): Observable<ClubResponse> {
    return this.http.patch<ClubResponse>(`${this.api}/clubs/${id}/status`, { status });
  }

  // Ancienne méthode conservée pour compatibilité
  toggleClubStatus(id: number, active: boolean): Observable<ClubResponse> {
    return this.updateStatus(id, active ? 'ACTIVE' : 'INACTIVE');
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/clubs/${id}`);
  }

  joinClub(id: number): Observable<any> {
    return this.http.post(`${this.api}/clubs/${id}/join`, {});
  }

  leaveClub(id: number): Observable<any> {
    return this.http.post(`${this.api}/clubs/${id}/leave`, {});
  }
}
