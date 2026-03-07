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

  // Propriétés pour le dashboard président
  contactEmail?: string;
  logoUrl?: string;
  primaryColor?: string;

  // Propriétés pour le dashboard étudiant
  objectif?: string;
  activities?: string[];
  galleryImages?: Array<{
    url: string;
    alt: string;
  }>;
  videos?: Array<{
    title: string;
    description: string;
    thumbnail: string;
    url: string;
  }>;

  // Autres propriétés utiles
  president?: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
  };
  events?: Array<{
    id: number;
    title: string;
    startDate: string;
  }>;
  upcomingEvents?: number;
  totalMembers?: number;
  monthlyRevenue?: number;
  socialLinks?: {
    facebook?: string;
    instagram?: string;
    twitter?: string;
    linkedin?: string;
  };
  tags?: string[];
  category?: string;
  establishedDate?: string;
  isActive?: boolean;
  detailedActivities?: Array<{
    title: string;
    date: string;
    participants: number;
    achievements: string;
    reviews: Array<{
      author: string;
      rating: number;
      comment: string;
    }>;
  }>;
}

@Injectable({ providedIn: 'root' })
export class ClubService {
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiUrl;

  // ========== MÉTHODES DE LECTURE ==========

  /**
   * Récupérer tous les clubs
   * GET /api/clubs
   */
  getAll(status?: string): Observable<ClubResponse[]> {
    let params = new HttpParams();
    if (status) params = params.set('status', status);
    return this.http.get<ClubResponse[]>(`${this.api}/clubs`, { params });
  }

  /**
   * Récupérer un club par ID
   * GET /api/clubs/{id}
   */
  getById(id: number): Observable<ClubResponse> {
    return this.http.get<ClubResponse>(`${this.api}/clubs/${id}`);
  }

  /**
   * Récupérer les clubs par président
   * GET /api/clubs/by-president/{presidentId}
   */
  getByPresident(presidentId: number): Observable<ClubResponse[]> {
    return this.http.get<ClubResponse[]>(`${this.api}/clubs/by-president/${presidentId}`);
  }

  // ========== MÉTHODES D'ADMINISTRATION ==========

  /**
   * Créer un nouveau club (admin)
   * POST /api/clubs
   */
  create(clubData: Partial<ClubResponse>): Observable<ClubResponse> {
    return this.http.post<ClubResponse>(`${this.api}/clubs`, clubData);
  }

  /**
   * Mettre à jour un club
   * PUT /api/clubs/{id}
   */
  update(id: number, clubData: Partial<ClubResponse>): Observable<ClubResponse> {
    return this.http.put<ClubResponse>(`${this.api}/clubs/${id}`, clubData);
  }

  /**
   * Valider un club (admin)
   * PUT /api/clubs/{id}/validate
   */
  validateClub(id: number): Observable<ClubResponse> {
    return this.http.put<ClubResponse>(`${this.api}/clubs/${id}/validate`, {});
  }

  /**
   * Rejeter un club (admin)
   * PUT /api/clubs/{id}/reject
   */
  rejectClub(id: number, reason: string): Observable<any> {
    return this.http.put(`${this.api}/clubs/${id}/reject`, { reason });
  }

  /**
   * Activer/Désactiver un club (admin)
   * PUT /api/clubs/{id}/status
   */
  toggleClubStatus(id: number, active: boolean): Observable<ClubResponse> {
    return this.http.put<ClubResponse>(`${this.api}/clubs/${id}/status`, { active });
  }

  /**
   * Supprimer un club (admin)
   * DELETE /api/clubs/{id}
   */
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/clubs/${id}`);
  }

  // ========== MÉTHODES POUR LES MEMBRES ==========

  /**
   * Rejoindre un club
   * POST /api/clubs/{id}/join
   */
  joinClub(id: number): Observable<any> {
    return this.http.post(`${this.api}/clubs/${id}/join`, {});
  }

  /**
   * Quitter un club
   * POST /api/clubs/{id}/leave
   */
  leaveClub(id: number): Observable<any> {
    return this.http.post(`${this.api}/clubs/${id}/leave`, {});
  }
}
