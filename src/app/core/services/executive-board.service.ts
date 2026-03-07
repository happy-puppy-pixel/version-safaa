import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface BoardPositionRequest {
  clubId: number;
  studentId: number;
  position: 'PRESIDENT' | 'VICE_PRESIDENT' | 'SECRETARY' | 'TREASURER' | 'HR_MANAGER' | 'MEDIA_MANAGER' | 'EVENT_MANAGER' | 'FINANCE_MANAGER' | 'ADMIN';
  startDate: string;
  endDate: string;
}

export interface BoardPositionResponse {
  id: number;
  clubId: number;
  clubName: string;
  studentId: number;
  studentFirstName?: string;
  studentLastName?: string;
  studentName: string;
  studentEmail: string;
  position: string;       // Garder position pour compatibilité
  role: string;           // Ajouter role pour cohérence
  startDate: string;
  endDate?: string;
  isActive: boolean;
}

@Injectable({ providedIn: 'root' })
export class ExecutiveBoardService {
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiUrl;

  // ========== MÉTHODES DE GESTION ==========

  /** Attribuer un rôle à un membre */
  assignRole(request: BoardPositionRequest): Observable<BoardPositionResponse> {
    return this.http.post<BoardPositionResponse>(`${this.api}/executive-board/assign`, request, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }

  /** Remplacer un membre (révoquer l'ancien et assigner le nouveau) */
  replaceMember(request: BoardPositionRequest & { previousPositionId: number }): Observable<BoardPositionResponse> {
    return this.http.post<BoardPositionResponse>(`${this.api}/executive-board/replace`, request);
  }

  /** Révoquer un membre du bureau */
  revoke(positionId: number): Observable<void> {
    return this.http.post<void>(`${this.api}/executive-board/${positionId}/revoke`, {});
  }

  // ========== MÉTHODES DE LECTURE ==========

  /** Récupérer les membres du bureau d'un club */
  getByClub(clubId: number): Observable<BoardPositionResponse[]> {
    return this.http.get<BoardPositionResponse[]>(`${this.api}/executive-board/club/${clubId}`);
  }

  /** Récupérer les membres actifs du bureau d'un club */
  getActiveByClub(clubId: number): Observable<BoardPositionResponse[]> {
    return this.http.get<BoardPositionResponse[]>(`${this.api}/executive-board/club/${clubId}/active`);
  }

  /** ✅ Récupérer les postes du bureau pour un étudiant spécifique */
  getByStudent(studentId: number): Observable<BoardPositionResponse[]> {
    return this.http.get<BoardPositionResponse[]>(`${this.api}/executive-board/student/${studentId}`);
  }

  /** Récupérer mes positions de bureau (étudiant connecté) */
  getMy(): Observable<BoardPositionResponse[]> {
    return this.http.get<BoardPositionResponse[]>(`${this.api}/executive-board/my`);
  }

  /** Récupérer un poste spécifique par ID */
  getById(id: number): Observable<BoardPositionResponse> {
    return this.http.get<BoardPositionResponse>(`${this.api}/executive-board/${id}`);
  }

  // ========== MÉTHODES UTILITAIRES ==========

  /** Vérifier si un étudiant a un rôle spécifique dans un club */
  hasRole(studentId: number, clubId: number, role: string): Observable<boolean> {
    return this.http.get<boolean>(`${this.api}/executive-board/check`, {
      params: {
        studentId: studentId.toString(),
        clubId: clubId.toString(),
        role: role
      }
    });
  }

  /** Récupérer tous les postes actifs (pour admin) */
  getAllActive(): Observable<BoardPositionResponse[]> {
    return this.http.get<BoardPositionResponse[]>(`${this.api}/executive-board/active`);
  }

  /** Récupérer l'historique des postes (pour admin) */
  getHistory(studentId?: number, clubId?: number): Observable<BoardPositionResponse[]> {
    let url = `${this.api}/executive-board/history`;
    const params: string[] = [];

    if (studentId) params.push(`studentId=${studentId}`);
    if (clubId) params.push(`clubId=${clubId}`);

    if (params.length > 0) {
      url += '?' + params.join('&');
    }

    return this.http.get<BoardPositionResponse[]>(url);
  }
}
