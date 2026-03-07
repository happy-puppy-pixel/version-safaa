import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ClubProposalRequest {
  name: string;
  description: string;
  objectives?: string;
  category?: string;
  expectedMembers?: number;
}

export interface ClubProposalResponse {
  id: number;
  name: string;
  description: string;
  objectives?: string;
  category?: string;
  expectedMembers?: number;
  proposerId: number;
  proposerName: string;
  proposerEmail: string;
  proposerStudentId?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  rejectionReason?: string;
  createdAt: string;
  reviewedAt?: string;
  reviewerId?: number;
  reviewerName?: string;
  clubId?: number; // ID du club créé si approuvé
}

@Injectable({ providedIn: 'root' })
export class ClubProposalService {
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiUrl;

  // ========== MÉTHODES PUBLIQUES (étudiants) ==========

  /**
   * Proposer un nouveau club
   * POST /api/club-proposals
   */
  propose(proposal: ClubProposalRequest): Observable<ClubProposalResponse> {
    return this.http.post<ClubProposalResponse>(`${this.api}/club-proposals`, proposal);
  }

  /**
   * Récupérer mes propositions (étudiant)
   * GET /api/club-proposals/my
   */
  getMy(): Observable<ClubProposalResponse[]> {
    return this.http.get<ClubProposalResponse[]>(`${this.api}/club-proposals/my`);
  }

  /**
   * Récupérer une proposition par ID (étudiant)
   * GET /api/club-proposals/{id}
   */
  getById(id: number): Observable<ClubProposalResponse> {
    return this.http.get<ClubProposalResponse>(`${this.api}/club-proposals/${id}`);
  }

  // ========== MÉTHODES ADMIN ==========

  /**
   * Récupérer toutes les propositions (admin)
   * GET /api/club-proposals
   */
  getAll(): Observable<ClubProposalResponse[]> {
    return this.http.get<ClubProposalResponse[]>(`${this.api}/club-proposals`);
  }

  /**
   * Récupérer les propositions en attente (admin)
   * GET /api/club-proposals/pending
   */
  getPending(): Observable<ClubProposalResponse[]> {
    return this.http.get<ClubProposalResponse[]>(`${this.api}/club-proposals/pending`);
  }

  /**
   * Récupérer les propositions approuvées (admin)
   * GET /api/club-proposals/approved
   */
  getApproved(): Observable<ClubProposalResponse[]> {
    return this.http.get<ClubProposalResponse[]>(`${this.api}/club-proposals/approved`);
  }

  /**
   * Récupérer les propositions rejetées (admin)
   * GET /api/club-proposals/rejected
   */
  getRejected(): Observable<ClubProposalResponse[]> {
    return this.http.get<ClubProposalResponse[]>(`${this.api}/club-proposals/rejected`);
  }

  /**
   * Approuver une proposition (admin)
   * POST /api/club-proposals/{id}/approve
   */
  approve(id: number): Observable<ClubProposalResponse> {
    return this.http.post<ClubProposalResponse>(`${this.api}/club-proposals/${id}/approve`, {});
  }

  /**
   * Approuver avec création automatique du club (admin)
   * POST /api/club-proposals/{id}/approve-with-club
   */
  approveWithClub(id: number, clubData?: Partial<any>): Observable<ClubProposalResponse> {
    return this.http.post<ClubProposalResponse>(`${this.api}/club-proposals/${id}/approve-with-club`, clubData || {});
  }

  /**
   * Rejeter une proposition (admin)
   * POST /api/club-proposals/{id}/reject
   */
  reject(id: number, reason?: string): Observable<ClubProposalResponse> {
    return this.http.post<ClubProposalResponse>(`${this.api}/club-proposals/${id}/reject`, { reason });
  }

  // ========== MÉTHODES DE MODIFICATION ==========

  /**
   * Mettre à jour une proposition (étudiant, seulement si en attente)
   * PUT /api/club-proposals/{id}
   */
  update(id: number, proposal: Partial<ClubProposalRequest>): Observable<ClubProposalResponse> {
    return this.http.put<ClubProposalResponse>(`${this.api}/club-proposals/${id}`, proposal);
  }

  /**
   * Annuler une proposition (étudiant, seulement si en attente)
   * DELETE /api/club-proposals/{id}
   */
  cancel(id: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/club-proposals/${id}`);
  }
}
