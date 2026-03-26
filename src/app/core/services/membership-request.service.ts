import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface MembershipRequestDTO {
  clubId: number;
  clubName: string;
  fullName: string;
  email: string;
  phone: string;
  studentId: string;
  motivation?: string;
}

export interface MembershipRequestResponse {
  id: number;
  clubId: number;
  clubName: string;
  fullName: string;
  email: string;
  phone: string;
  studentId: string;
  motivation?: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  createdAt: string;
  updatedAt?: string;
}

@Injectable({ providedIn: 'root' })
export class MembershipRequestService {
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiUrl;

  submit(request: MembershipRequestDTO): Observable<MembershipRequestResponse> {
    return this.http.post<MembershipRequestResponse>(`${this.api}/membership-requests`, request);
  }

  getByClub(clubId: number): Observable<MembershipRequestResponse[]> {
    return this.http.get<MembershipRequestResponse[]>(`${this.api}/membership-requests/club/${clubId}`);
  }

  getPending(): Observable<MembershipRequestResponse[]> {
    return this.http.get<MembershipRequestResponse[]>(`${this.api}/membership-requests/pending`);
  }

  accept(id: number): Observable<MembershipRequestResponse> {
    return this.http.patch<MembershipRequestResponse>(`${this.api}/membership-requests/${id}/accept`, {});
  }

  reject(id: number): Observable<MembershipRequestResponse> {
    return this.http.patch<MembershipRequestResponse>(`${this.api}/membership-requests/${id}/reject`, {});
  }

  getByUser(email: string): Observable<MembershipRequestResponse[]> {
    return this.http.get<MembershipRequestResponse[]>(`${this.api}/membership-requests/user/${email}`);
  }
}
