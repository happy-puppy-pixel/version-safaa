import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface CertificateResponse {
  id: number;
  eventId: number;
  eventTitle: string;
  eventDate: string;
  studentId: number;
  studentName: string;
  studentEmail: string;
  verificationCode: string;
  type: 'PARTICIPATION' | 'ACHIEVEMENT' | 'VOLUNTEER';
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class CertificateService {
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiUrl;

  /** Récupérer mes certificats */
  getMy(): Observable<CertificateResponse[]> {
    return this.http.get<CertificateResponse[]>(`${this.api}/certificates/my`);
  }

  /** Récupérer un certificat par ID */
  getById(id: number): Observable<CertificateResponse> {
    return this.http.get<CertificateResponse>(`${this.api}/certificates/${id}`);
  }

  /** Télécharger le PDF du certificat */
  downloadPdf(certificateId: number): Observable<Blob> {
    return this.http.get(`${this.api}/certificates/${certificateId}/pdf`, { responseType: 'blob' });
  }

  /** Vérifier un certificat par code */
  verify(code: string): Observable<CertificateResponse> {
    return this.http.get<CertificateResponse>(`${this.api}/certificates/verify/${code}`);
  }
}
