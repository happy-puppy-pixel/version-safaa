import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ClubJoinRequest {
  id?: number;
  clubId: number;
  clubName: string;
  studentName: string;
  email: string;
  filiere: string;
  motivation: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
  processedAt?: string;
  processedBy?: string;
  comments?: string;
}

export interface CreateClubJoinRequest {
  clubId: number;
  studentName: string;
  email: string;
  filiere: string;
  motivation: string;
}

@Injectable({
  providedIn: 'root'
})
export class ClubJoinRequestService {
  private readonly apiUrl = 'http://localhost:3000/api/club-join-requests';

  constructor(private readonly http: HttpClient) {}

  // Créer une nouvelle demande d'intégration
  createJoinRequest(request: CreateClubJoinRequest): Observable<ClubJoinRequest> {
    return this.http.post<ClubJoinRequest>(this.apiUrl, request);
  }

  // Obtenir toutes les demandes (pour HR)
  getAllRequests(): Observable<ClubJoinRequest[]> {
    return this.http.get<ClubJoinRequest[]>(this.apiUrl);
  }

  // Obtenir les demandes par statut
  getRequestsByStatus(status: 'PENDING' | 'APPROVED' | 'REJECTED'): Observable<ClubJoinRequest[]> {
    return this.http.get<ClubJoinRequest[]>(`${this.apiUrl}?status=${status}`);
  }

  // Approuver une demande
  approveRequest(requestId: number, comments?: string): Observable<ClubJoinRequest> {
    return this.http.patch<ClubJoinRequest>(`${this.apiUrl}/${requestId}/approve`, { comments });
  }

  // Rejeter une demande
  rejectRequest(requestId: number, comments?: string): Observable<ClubJoinRequest> {
    return this.http.patch<ClubJoinRequest>(`${this.apiUrl}/${requestId}/reject`, { comments });
  }

  // Supprimer une demande
  deleteRequest(requestId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${requestId}`);
  }
}
