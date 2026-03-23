import { Injectable, inject } from '@angular/core';

import { HttpClient } from '@angular/common/http';

import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

import { TicketResponse } from './ticket.service'; // Ajouter cet import



export interface EventResponse {

  id: number;

  clubId: number;

  clubName: string;

  title: string;

  description: string;

  type: string;

  startDate: string;

  endDate: string;

  memberPrice: number;

  nonMemberPrice: number;

  maxParticipants: number;

  location: string;

  currentParticipants: number;

  member: boolean;  // true if current user is club member (gets member price)

  availableSeats?: number; // Ajouter cette propriété

}



export interface PageResponse<T> {

  content: T[];

  totalElements: number;

  totalPages: number;

  size: number;

  number: number;

}



// ✅ Nouvelle interface pour la réponse d'inscription avec ticket

export interface EventRegistrationResponse {

  id: number;

  eventId: number;

  eventTitle: string;

  studentId: number;

  studentName: string;

  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED';

  registeredAt: string;

  ticket?: TicketResponse; // Ticket généré

}



@Injectable({ providedIn: 'root' })

export class EventService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl = `${environment.apiUrl}/events`;



  getAll(page = 0, size = 20): Observable<PageResponse<EventResponse>> {

    return this.http.get<PageResponse<EventResponse>>(

      `${this.apiUrl}?page=${page}&size=${size}`

    );

  }



  getById(id: number): Observable<EventResponse> {

    return this.http.get<EventResponse>(`${this.apiUrl}/${id}`);

  }



  getByClub(clubId: number): Observable<EventResponse[]> {

    return this.http.get<EventResponse[]>(`${this.apiUrl}/club/${clubId}`);

  }



  create(event: Partial<EventResponse>): Observable<EventResponse> {

    return this.http.post<EventResponse>(this.apiUrl, event);

  }



  update(id: number, event: Partial<EventResponse>): Observable<EventResponse> {

    return this.http.put<EventResponse>(`${this.apiUrl}/${id}`, event);

  }



  /**

   * ✅ S'inscrire à un événement (retourne un ticket)

   * POST /api/events/{eventId}/register

   */

  register(eventId: number, paymentMethod: 'CARD' | 'CASH' = 'CARD'): Observable<EventRegistrationResponse> {

    return this.http.post<EventRegistrationResponse>(`${this.apiUrl}/${eventId}/register`, { paymentMethod });

  }



  /**

   * ✅ Vérifier la disponibilité

   * GET /api/events/{eventId}/capacity

   */

  checkCapacity(eventId: number): Observable<{ available: boolean; remaining: number }> {

    return this.http.get<{ available: boolean; remaining: number }>(`${this.apiUrl}/${eventId}/capacity`);

  }



  /**

   * ✅ Annuler une inscription

   * DELETE /api/events/{eventId}/cancel

   */

  cancel(eventId: number): Observable<any> {

    return this.http.delete(`${this.apiUrl}/${eventId}/cancel`);

  }



  /**

   * ✅ Récupérer les inscriptions de l'utilisateur

   * GET /api/events/my-registrations

   */

  getMyRegistrations(): Observable<EventRegistrationResponse[]> {

    return this.http.get<EventRegistrationResponse[]>(`${this.apiUrl}/my-registrations`);

  }



  delete(id: number): Observable<void> {

    return this.http.delete<void>(`${this.apiUrl}/${id}`);

  }

}

