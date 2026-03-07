import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface TicketResponse {
  id: number;
  eventId: number;
  eventTitle: string;
  eventDate: string;
  eventLocation: string;
  studentId: number;
  studentName: string;
  studentEmail: string;
  qrCode: string;
  status: 'VALID' | 'USED' | 'CANCELLED';
  createdAt: string;
  usedAt?: string;
}

@Injectable({ providedIn: 'root' })
export class TicketService {
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiUrl;

  /** Récupérer mes tickets */
  getMy(): Observable<TicketResponse[]> {
    return this.http.get<TicketResponse[]>(`${this.api}/tickets/my`);
  }

  /** Récupérer un ticket par ID */
  getById(id: number): Observable<TicketResponse> {
    return this.http.get<TicketResponse>(`${this.api}/tickets/${id}`);
  }

  /** Télécharger le PDF du ticket */
  downloadPdf(ticketId: number): Observable<Blob> {
    return this.http.get(`${this.api}/tickets/${ticketId}/pdf`, { responseType: 'blob' });
  }

  /** Valider un ticket (scan QR code) */
  validate(qrCode: string): Observable<TicketResponse> {
    return this.http.post<TicketResponse>(`${this.api}/tickets/validate`, { qrCode });
  }

  /** Récupérer les tickets d'un événement (organisateur) */
  getByEvent(eventId: number): Observable<TicketResponse[]> {
    return this.http.get<TicketResponse[]>(`${this.api}/tickets/event/${eventId}`);
  }
}
