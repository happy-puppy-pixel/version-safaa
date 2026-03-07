import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface MembershipResponse {
  id: number;
  studentId: number;
  studentFirstName: string;
  studentLastName: string;
  studentEmail: string;
  clubId: number;
  clubName: string;
  status: string;
  startDate: string;
  endDate: string | null;
  role?: string;
  positionId?: number;
}

export interface CreateMembershipRequest {
  studentId: number;
  clubId: number;
  role?: string;
  startDate: string;
}

@Injectable({ providedIn: 'root' })
export class MembershipService {
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiUrl;

  // ========== MÉTHODES DE LECTURE ==========

  /**
   * Récupérer toutes les adhésions (admin)
   * GET /api/memberships
   */
  getAll(): Observable<MembershipResponse[]> {
    const url = `${this.api}/memberships`;
    console.log('🌐 Appel GET all members:', url);

    const headers = new HttpHeaders({
      'Cache-Control': 'no-cache',
      'Pragma': 'no-cache'
    });

    return this.http.get<MembershipResponse[]>(url, { headers });
  }

  /**
   * Récupérer une adhésion par ID
   * GET /api/memberships/{id}
   */
  getById(id: number | string): Observable<MembershipResponse> {
    const url = `${this.api}/memberships/${id}`;
    console.log('🌐 Appel GET member by id:', url);
    return this.http.get<MembershipResponse>(url);
  }

  /**
   * Récupérer les adhésions d'un club
   * GET /api/memberships/club/{clubId}
   */
  getByClub(clubId: number): Observable<MembershipResponse[]> {
    const url = `${this.api}/memberships/club/${clubId}`;
    console.log('🌐 Appel GET members by club:', url);
    return this.http.get<MembershipResponse[]>(url);
  }

  /**
   * Récupérer les adhésions de l'utilisateur connecté
   * GET /api/memberships/my
   */
  getMy(): Observable<MembershipResponse[]> {
    const url = `${this.api}/memberships/my`;
    console.log('🌐 Appel GET my memberships:', url);
    return this.http.get<MembershipResponse[]>(url);
  }

  /**
   * Récupérer les adhésions de mon club (pour les membres du bureau)
   * GET /api/memberships/my-club
   */
  getMyClub(): Observable<MembershipResponse[]> {
    const url = `${this.api}/memberships/my-club`;
    console.log('🌐 Appel GET my club members:', url);
    return this.http.get<MembershipResponse[]>(url);
  }

  /**
   * Récupérer les adhésions en attente d'un club
   * GET /api/memberships/club/{clubId}/pending
   */
  getPendingByClub(clubId: number): Observable<MembershipResponse[]> {
    const url = `${this.api}/memberships/club/${clubId}/pending`;
    console.log('🌐 Appel GET pending members:', url);
    return this.http.get<MembershipResponse[]>(url);
  }

  // ========== MÉTHODES DE CRÉATION ==========

  /**
   * ✅ CRÉER UNE NOUVELLE ADHÉSION (admin)
   * POST /api/memberships
   */
  create(membership: CreateMembershipRequest): Observable<MembershipResponse> {
    const url = `${this.api}/memberships`;
    console.log('🌐 Appel POST create membership:', url, membership);
    return this.http.post<MembershipResponse>(url, membership);
  }

  /**
   * Demander à rejoindre un club (étudiant)
   * POST /api/memberships/request
   */
  request(clubId: number): Observable<MembershipResponse> {
    const url = `${this.api}/memberships/request`;
    console.log('🌐 Appel POST request membership:', url, { clubId });
    return this.http.post<MembershipResponse>(url, { clubId });
  }

  // ========== MÉTHODES DE VALIDATION ==========

  /**
   * Valider une adhésion
   * PUT /api/memberships/{id}/validate
   */
  validate(membershipId: number): Observable<MembershipResponse> {
    const url = `${this.api}/memberships/${membershipId}/validate`;
    console.log('🌐 Appel PUT validate membership:', url);
    return this.http.put<MembershipResponse>(url, {});
  }

  /**
   * Valider une adhésion (version avec message)
   * PUT /api/memberships/{id}/validate
   */
  validateMembership(membershipId: number): Observable<{ message: string }> {
    const url = `${this.api}/memberships/${membershipId}/validate`;
    console.log('🌐 Appel PUT validate membership (with message):', url);
    return this.http.put<{ message: string }>(url, {});
  }

  /**
   * Rejeter une adhésion
   * PUT /api/memberships/{id}/reject
   */
  reject(membershipId: number, reason?: string): Observable<MembershipResponse> {
    const url = `${this.api}/memberships/${membershipId}/reject`;
    console.log('🌐 Appel PUT reject membership:', url, { reason });
    return this.http.put<MembershipResponse>(url, { reason });
  }

  /**
   * Rejeter une adhésion (version avec message)
   * PUT /api/memberships/{id}/reject
   */
  rejectMembership(membershipId: number, reason?: string): Observable<{ message: string }> {
    const url = `${this.api}/memberships/${membershipId}/reject`;
    console.log('🌐 Appel PUT reject membership (with message):', url, { reason });
    return this.http.put<{ message: string }>(url, { reason });
  }

  // ========== MÉTHODES DE SUPPRESSION ==========

  /**
   * Supprimer une adhésion
   * DELETE /api/memberships/{id}
   */
  delete(membershipId: number): Observable<MembershipResponse> {
    const url = `${this.api}/memberships/${membershipId}`;
    console.log('🌐 Appel DELETE membership:', url);
    return this.http.delete<MembershipResponse>(url);
  }

  // ========== MÉTHODES DE MISE À JOUR ==========

  /**
   * Mettre à jour le rôle d'un membre (admin)
   * PUT /api/memberships/{id}/role
   */
  updateRole(membershipId: number, role: string): Observable<MembershipResponse> {
    const url = `${this.api}/memberships/${membershipId}/role`;
    console.log('🌐 Appel PUT update role:', url, { role });
    return this.http.put<MembershipResponse>(url, { role });
  }

  /**
   * Solution temporaire: récupérer tous les clubs et leurs membres
   * À utiliser seulement si l'endpoint admin n'existe pas
   */
  // getAllMembersManually(): Observable<MembershipResponse[]> {
  //   // 1. Récupérer tous les clubs
  //   return this.http.get<any[]>(`${this.api}/clubs`).pipe(
  //     switchMap(clubs => {
  //       // 2. Pour chaque club, récupérer ses membres
  //       const requests = clubs.map(club =>
  //         this.getByClub(club.id).pipe(
  //           catchError(() => of([])) // Ignorer les erreurs
  //         )
  //       );
  //       // 3. Combiner tous les résultats
  //       return forkJoin(requests).pipe(
  //         map(results => results.flat()) // Aplatir le tableau
  //       );
  //     })
  //   );
  // }
}
