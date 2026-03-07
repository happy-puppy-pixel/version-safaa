import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { EventService, EventResponse, EventRegistrationResponse } from '../../core/services/event.service';
import { TicketService } from '../../core/services/ticket.service';
import { AuthService } from '../../core/services/auth.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-event-register',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="event-register-page">
      <div class="page-header">
        <h1>Inscription à l'événement</h1>
        <a routerLink="/events" class="back-link">
          <i class="fas fa-arrow-left"></i> Retour aux événements
        </a>
      </div>

      @if (loading) {
        <div class="loading">
          <i class="fas fa-spinner fa-spin"></i>
          <p>Chargement...</p>
        </div>
      }

      @if (event && !loading) {
        <div class="event-summary">
          <h2>{{ event.title }}</h2>
          <div class="event-info">
            <div class="info-item">
              <i class="fas fa-calendar"></i>
              <span>{{ formatDate(event.startDate) }}</span>
            </div>
            <div class="info-item">
              <i class="fas fa-map-marker-alt"></i>
              <span>{{ event.location }}</span>
            </div>
            <div class="info-item">
              <i class="fas fa-users"></i>
              <span>{{ event.currentParticipants }} / {{ event.maxParticipants }} participants</span>
            </div>
          </div>

          @if (capacityCheck) {
            <div class="capacity-info" [class.available]="capacityCheck.available" [class.full]="!capacityCheck.available">
              @if (capacityCheck.available) {
                <i class="fas fa-check-circle"></i>
                <span>{{ capacityCheck.remaining }} places disponibles</span>
              } @else {
                <i class="fas fa-times-circle"></i>
                <span>Événement complet</span>
              }
            </div>
          }
        </div>

        @if (capacityCheck?.available) {
          <div class="registration-section">
            <h3>Confirmez votre inscription</h3>

            @if (event.type === 'FESTIVE') {
              <div class="price-info">
                <div class="price-option" [class.selected]="selectedPrice === event.memberPrice">
                  <div class="price-header">
                    <i class="fas fa-user-check"></i>
                    <span>Membre du club</span>
                  </div>
                  <div class="price-value">{{ event.memberPrice }} MAD</div>
                  <button
                    class="btn-select-price"
                    (click)="selectPrice(event.memberPrice, 'CARD')"
                    [disabled]="!event.member"
                  >
                    @if (event.member) {
                      Sélectionner
                    } @else {
                      Réservé aux membres
                    }
                  </button>
                </div>

                <div class="price-option" [class.selected]="selectedPrice === event.nonMemberPrice">
                  <div class="price-header">
                    <i class="fas fa-user"></i>
                    <span>Non-membre</span>
                  </div>
                  <div class="price-value">{{ event.nonMemberPrice }} MAD</div>
                  <button
                    class="btn-select-price"
                    (click)="selectPrice(event.nonMemberPrice, 'CARD')"
                  >
                    Sélectionner
                  </button>
                </div>
              </div>
            }

            @if (selectedPrice || event.type === 'ACADEMIC') {
              <div class="payment-method" *ngIf="event.type === 'FESTIVE'">
                <h4>Méthode de paiement</h4>
                <div class="payment-options">
                  <button
                    class="payment-option"
                    [class.active]="paymentMethod === 'CARD'"
                    (click)="paymentMethod = 'CARD'"
                  >
                    <i class="fas fa-credit-card"></i>
                    <span>Carte bancaire</span>
                  </button>
                  <button
                    class="payment-option"
                    [class.active]="paymentMethod === 'CASH'"
                    (click)="paymentMethod = 'CASH'"
                  >
                    <i class="fas fa-money-bill-wave"></i>
                    <span>Espèces (à valider)</span>
                  </button>
                </div>
              </div>

              <div class="total-section">
                <div class="total-line">
                  <span>Total</span>
                  <span class="total-amount">{{ event.type === 'ACADEMIC' ? '0' : selectedPrice }} MAD</span>
                </div>
                <button
                  class="btn-register"
                  (click)="register()"
                  [disabled]="registering"
                >
                  @if (registering) {
                    <i class="fas fa-spinner fa-spin"></i>
                    <span>Inscription en cours...</span>
                  } @else {
                    <i class="fas fa-check"></i>
                    <span>Confirmer l'inscription</span>
                  }
                </button>
              </div>
            }
          </div>
        }

        @if (error) {
          <div class="error-message">
            <i class="fas fa-exclamation-circle"></i>
            <span>{{ error }}</span>
          </div>
        }
      }

      <!-- Modal de succès avec ticket -->
      @if (registrationSuccess && ticket) {
        <div class="success-modal-overlay" (click)="closeSuccessModal()">
          <div class="success-modal" (click)="$event.stopPropagation()">
            <div class="success-header">
              <i class="fas fa-check-circle"></i>
              <h2>Inscription confirmée !</h2>
            </div>
            <div class="success-body">
              <p>Votre inscription à l'événement <strong>{{ event?.title }}</strong> a été confirmée.</p>

              <div class="ticket-info">
                <h3>Votre ticket</h3>
                <div class="ticket-details">
                  <p><strong>Événement:</strong> {{ ticket.eventTitle }}</p>
                  <p><strong>Participant:</strong> {{ ticket.studentName }}</p>
                  <p><strong>Date:</strong> {{ formatDate(ticket.eventDate) }}</p>
                  <p><strong>Code QR:</strong> {{ ticket.qrCode }}</p>
                </div>
              </div>

              <div class="action-buttons">
                <button class="btn-primary" (click)="viewTicket()">
                  <i class="fas fa-ticket-alt"></i>
                  <span>Voir mes tickets</span>
                </button>
                <button class="btn-secondary" (click)="downloadTicket()">
                  <i class="fas fa-download"></i>
                  <span>Télécharger</span>
                </button>
              </div>
            </div>
            <button class="btn-close" (click)="closeSuccessModal()">
              <i class="fas fa-times"></i>
            </button>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .event-register-page {
      max-width: 900px;
    }

    .page-header {
      margin-bottom: 2rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem;

      h1 {
        font-size: 2.5rem;
        font-weight: 700;
        color: var(--text);
        margin: 0;
      }

      .back-link {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        color: var(--accent);
        text-decoration: none;
        font-weight: 500;
        transition: var(--transition);

        &:hover {
          color: var(--accent-dark);
        }
      }
    }

    .loading {
      text-align: center;
      padding: 4rem 2rem;
      color: var(--text-light);

      i {
        font-size: 3rem;
        margin-bottom: 1rem;
        color: var(--accent);
      }
    }

    .event-summary {
      background: var(--white);
      border-radius: var(--border-radius-lg);
      box-shadow: 0 4px 16px var(--shadow);
      padding: 2rem;
      margin-bottom: 2rem;

      h2 {
        font-size: 2rem;
        font-weight: 600;
        color: var(--text);
        margin-bottom: 1.5rem;
      }

      .event-info {
        display: flex;
        flex-direction: column;
        gap: 1rem;
        margin-bottom: 1.5rem;
      }

      .info-item {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        color: var(--text-light);

        i {
          color: var(--accent);
          width: 20px;
        }
      }

      .capacity-info {
        padding: 1rem;
        border-radius: var(--border-radius);
        display: flex;
        align-items: center;
        gap: 0.75rem;
        font-weight: 600;

        &.available {
          background: rgba(46, 213, 115, 0.1);
          color: var(--success);
        }

        &.full {
          background: rgba(255, 71, 87, 0.1);
          color: var(--danger);
        }
      }
    }

    .registration-section {
      background: var(--white);
      border-radius: var(--border-radius-lg);
      box-shadow: 0 4px 16px var(--shadow);
      padding: 2rem;

      h3 {
        font-size: 1.5rem;
        font-weight: 600;
        color: var(--text);
        margin-bottom: 1.5rem;
      }
    }

    .price-info {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2rem;
    }

    .price-option {
      border: 2px solid var(--border);
      border-radius: var(--border-radius-lg);
      padding: 1.5rem;
      text-align: center;
      transition: var(--transition);

      &.selected {
        border-color: var(--accent);
        background: rgba(135, 206, 235, 0.05);
      }

      .price-header {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
        margin-bottom: 1rem;
        color: var(--text-light);
        font-weight: 500;

        i {
          color: var(--accent);
        }
      }

      .price-value {
        font-size: 2rem;
        font-weight: 700;
        color: var(--text);
        margin-bottom: 1rem;
      }

      .btn-select-price {
        width: 100%;
        padding: 0.75rem;
        background: var(--accent);
        color: var(--white);
        border: none;
        border-radius: var(--border-radius);
        font-weight: 600;
        cursor: pointer;
        transition: var(--transition);

        &:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(135, 206, 235, 0.4);
        }

        &:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
      }
    }

    .payment-method {
      margin-bottom: 2rem;

      h4 {
        font-size: 1.1rem;
        font-weight: 600;
        color: var(--text);
        margin-bottom: 1rem;
      }

      .payment-options {
        display: flex;
        gap: 1rem;
      }

      .payment-option {
        flex: 1;
        padding: 1rem;
        border: 2px solid var(--border);
        border-radius: var(--border-radius);
        background: var(--white);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.5rem;
        cursor: pointer;
        transition: var(--transition);

        i {
          font-size: 2rem;
          color: var(--text-light);
        }

        span {
          font-weight: 500;
          color: var(--text);
        }

        &.active {
          border-color: var(--accent);
          background: rgba(135, 206, 235, 0.1);

          i {
            color: var(--accent);
          }
        }

        &:hover {
          border-color: var(--accent);
        }
      }
    }

    .total-section {
      padding-top: 2rem;
      border-top: 2px solid var(--border);

      .total-line {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1.5rem;
        font-size: 1.2rem;
        font-weight: 600;
        color: var(--text);

        .total-amount {
          font-size: 1.5rem;
          color: var(--accent);
        }
      }

      .btn-register {
        width: 100%;
        padding: 1rem 2rem;
        background: linear-gradient(135deg, var(--accent), var(--accent-dark));
        color: var(--white);
        border: none;
        border-radius: var(--border-radius);
        font-weight: 600;
        font-size: 1.1rem;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.75rem;
        cursor: pointer;
        transition: var(--transition);

        &:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(135, 206, 235, 0.4);
        }

        &:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
      }
    }

    .error-message {
      background: rgba(255, 71, 87, 0.1);
      border: 1px solid rgba(255, 71, 87, 0.3);
      border-radius: var(--border-radius);
      padding: 1rem;
      display: flex;
      align-items: center;
      gap: 0.75rem;
      color: var(--danger);
      margin-top: 1rem;
    }

    /* Modal de succès */
    .success-modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0,0,0,0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      padding: 2rem;
    }

    .success-modal {
      background: white;
      border-radius: 12px;
      max-width: 500px;
      width: 100%;
      position: relative;
      padding: 2rem;
    }

    .success-header {
      text-align: center;
      margin-bottom: 2rem;

      i {
        font-size: 4rem;
        color: #2ed573;
        margin-bottom: 1rem;
      }

      h2 {
        font-size: 1.75rem;
        color: #333;
      }
    }

    .success-body {
      p {
        text-align: center;
        margin-bottom: 1.5rem;
        color: #666;
      }
    }

    .ticket-info {
      background: #f8f9fa;
      border-radius: 8px;
      padding: 1.5rem;
      margin-bottom: 1.5rem;

      h3 {
        margin-bottom: 1rem;
        color: #333;
      }
    }

    .ticket-details {
      p {
        text-align: left;
        margin: 0.5rem 0;
        font-family: 'Courier New', monospace;
      }
    }

    .action-buttons {
      display: flex;
      gap: 1rem;
    }

    .btn-primary, .btn-secondary {
      flex: 1;
      padding: 0.875rem 1.5rem;
      border-radius: 8px;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      cursor: pointer;
      border: none;
      transition: all 0.3s ease;
    }

    .btn-primary {
      background: linear-gradient(135deg, #87CEEB, #5fa8d3);
      color: white;

      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(135,206,235,0.4);
      }
    }

    .btn-secondary {
      background: transparent;
      border: 2px solid #e0e0e0;
      color: #333;

      &:hover {
        border-color: #87CEEB;
        color: #87CEEB;
      }
    }

    .btn-close {
      position: absolute;
      top: 1rem;
      right: 1rem;
      background: transparent;
      border: none;
      font-size: 1.5rem;
      color: #666;
      cursor: pointer;

      &:hover {
        color: #333;
      }
    }

    @media (max-width: 768px) {
      .price-info {
        grid-template-columns: 1fr;
      }

      .payment-options {
        flex-direction: column;
      }

      .action-buttons {
        flex-direction: column;
      }
    }
  `]
})
export class EventRegisterComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly eventService = inject(EventService);
  private readonly ticketService = inject(TicketService);
  readonly auth = inject(AuthService);

  event: EventResponse | null = null;
  loading = true;
  registering = false;
  error = '';
  capacityCheck: { available: boolean; remaining: number } | null = null;
  selectedPrice: number | null = null;
  paymentMethod: 'CARD' | 'CASH' = 'CARD';

  // État de succès
  registrationSuccess = false;
  ticket: any = null;
  registration: EventRegistrationResponse | null = null;

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      this.loading = false;
      return;
    }

    this.eventService.getById(id).subscribe({
      next: (e) => {
        this.event = e;
        this.loading = false;
        this.checkCapacity();
      },
      error: () => {
        this.loading = false;
        this.error = 'Erreur lors du chargement de l\'événement';
      }
    });
  }

  checkCapacity(): void {
    if (!this.event) return;

    this.eventService.checkCapacity(this.event.id).subscribe({
      next: (check) => {
        this.capacityCheck = check;
      },
      error: () => {
        this.capacityCheck = { available: false, remaining: 0 };
      }
    });
  }

  selectPrice(price: number, method: 'CARD' | 'CASH'): void {
    this.selectedPrice = price;
    this.paymentMethod = method;
  }

  register(): void {
    if (!this.event || !this.auth.isLoggedIn()) {
      this.error = 'Vous devez être connecté pour vous inscrire';
      return;
    }

    if (this.event.type === 'FESTIVE' && !this.selectedPrice) {
      this.error = 'Veuillez sélectionner un tarif';
      return;
    }

    this.registering = true;
    this.error = '';

    // ✅ Utiliser la méthode register du EventService qui retourne un ticket
    this.eventService.register(this.event.id, this.paymentMethod).subscribe({
      next: (registration) => {
        this.registration = registration;
        this.ticket = registration.ticket;
        this.registrationSuccess = true;
        this.registering = false;
      },
      error: (e) => {
        this.registering = false;
        if (e.status === 409) {
          this.error = 'Vous êtes déjà inscrit à cet événement';
        } else if (e.status === 400) {
          this.error = 'L\'événement est complet';
        } else if (e.status === 404 || e.status === 500) {
          this.error = 'L\'endpoint d\'inscription aux événements n\'est pas encore implémenté dans le backend. Cette fonctionnalité sera disponible une fois l\'endpoint créé.';
          console.error('Détails erreur:', e.error);
        } else {
          this.error = e.error?.message || 'Erreur lors de l\'inscription';
        }
      }
    });
  }

  viewTicket(): void {
    this.router.navigate(['/tickets']);
  }

  downloadTicket(): void {
    if (this.ticket) {
      this.ticketService.downloadPdf(this.ticket.id).subscribe({
        next: (blob) => {
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `ticket-${this.ticket.id}.pdf`;
          link.click();
          window.URL.revokeObjectURL(url);
        },
        error: (err) => {
          console.error('Erreur téléchargement ticket:', err);
          alert('Erreur lors du téléchargement du ticket');
        }
      });
    }
  }

  closeSuccessModal(): void {
    this.registrationSuccess = false;
    this.router.navigate(['/tickets']);
  }

  formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}
