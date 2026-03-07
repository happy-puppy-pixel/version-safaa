import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface PaymentRequest {
  eventId: number;
  amount: number;
  paymentMethod: 'CARD' | 'CASH';
}

export interface PaymentResponse {
  id: number;
  eventId: number;
  eventTitle: string;
  studentId: number;
  studentName: string;
  studentFirstName?: string;
  studentLastName?: string;
  entityType?: string;
  paymentType?: string;
  amount: number;
  paymentMethod: 'CARD' | 'CASH' | 'BANK_TRANSFER' | 'OTHER';
  status: 'PENDING' | 'VALIDATED' | 'FAILED' | 'REFUNDED';
  createdAt: string;
  validatedAt?: string;
  validatorId?: number;
  description?: string;
  clubId?: number; // Ajout de clubId pour les filtres par club
  clubName?: string; // Ajout du nom du club
}

@Injectable({ providedIn: 'root' })
export class PaymentService {
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiUrl;

  /** Effectuer un paiement */
  pay(request: PaymentRequest): Observable<PaymentResponse> {
    return this.http.post<PaymentResponse>(`${this.api}/payments`, request);
  }

  /** Simuler un paiement (pour développement) */
  simulatePayment(request: PaymentRequest): Observable<PaymentResponse> {
    return this.http.post<PaymentResponse>(`${this.api}/payments/simulate`, request);
  }

  /** Récupérer mes paiements */
  getMy(): Observable<PaymentResponse[]> {
    return this.http.get<PaymentResponse[]>(`${this.api}/payments/my`);
  }

  /** Récupérer tous les paiements (admin/trésorier) */
  getAll(): Observable<PaymentResponse[]> {
    return this.http.get<PaymentResponse[]>(`${this.api}/payments`);
  }

  /**
   * ✅ Récupérer les paiements d'un club spécifique (responsable finance)
   * @param clubId - L'ID du club
   */
  getByClub(clubId: number): Observable<PaymentResponse[]> {
    return this.http.get<PaymentResponse[]>(`${this.api}/payments/club/${clubId}`);
  }

  /** Récupérer les paiements en attente de validation (trésorier) */
  getPending(): Observable<PaymentResponse[]> {
    return this.http.get<PaymentResponse[]>(`${this.api}/payments/pending`);
  }

  /** Valider un paiement en espèces (trésorier) */
  validateCashPayment(paymentId: number): Observable<PaymentResponse> {
    return this.http.post<PaymentResponse>(`${this.api}/payments/${paymentId}/validate`, {});
  }

  /** Rembourser un paiement */
  refundPayment(paymentId: number, reason: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.api}/payments/${paymentId}/refund`, { reason });
  }

  /** Rejeter un paiement */
  rejectPayment(paymentId: number): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.api}/payments/${paymentId}/reject`, {});
  }

  /** Marquer comme échoué */
  markAsFailed(paymentId: number): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.api}/payments/${paymentId}/fail`, {});
  }

  /** Exporter un rapport financier */
  exportFinancialReport(period: string): Observable<Blob> {
    return this.http.get(`${this.api}/payments/reports/${period}`, {
      responseType: 'blob'
    });
  }
}
