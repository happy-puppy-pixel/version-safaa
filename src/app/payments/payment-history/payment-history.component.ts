import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PaymentService, PaymentResponse } from '../../core/services/payment.service';
import { AuthService } from '../../core/services/auth.service';
import {FormsModule} from '@angular/forms';


@Component({
  selector: 'app-payment-history',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="payment-history-page">
      <div class="page-header">
        <h1>Historique des paiements</h1>
        <p class="subtitle">Consultez tous vos paiements</p>
      </div>

      @if (loading) {
        <div class="loading">
          <i class="fas fa-spinner fa-spin"></i>
          <p>Chargement de vos paiements...</p>
        </div>
      }

      @if (error) {
        <div class="error-message">
          <i class="fas fa-exclamation-circle"></i>
          <p>{{ error }}</p>
        </div>
      }

      @if (!loading && !error) {
        <!-- Résumé des paiements -->
        <div class="payments-summary">
          <div class="summary-card">
            <span class="summary-label">Total payé</span>
            <span class="summary-value">{{ totalPaid | number:'1.2-2' }} MAD</span>
          </div>
          <div class="summary-card">
            <span class="summary-label">En attente</span>
            <span class="summary-value pending">{{ pendingAmount | number:'1.2-2' }} MAD</span>
          </div>
          <div class="summary-card">
            <span class="summary-label">Paiements</span>
            <span class="summary-value">{{ filteredPayments.length }}</span>
          </div>
        </div>

        <!-- Filtres -->
        <div class="filters-bar">
          <select [(ngModel)]="statusFilter" (change)="filterPayments()" class="filter-select">
            <option value="">Tous les statuts</option>
            <option value="VALIDATED">Validés</option>
            <option value="PENDING">En attente</option>
            <option value="FAILED">Échoués</option>
          </select>
          <select [(ngModel)]="methodFilter" (change)="filterPayments()" class="filter-select">
            <option value="">Toutes les méthodes</option>
            <option value="CARD">Carte bancaire</option>
            <option value="CASH">Espèces</option>
          </select>
        </div>

        <!-- Liste des paiements -->
        <div class="payments-list">
          @for (payment of filteredPayments; track payment.id) {
            <div class="payment-card" [class]="'status-' + payment.status.toLowerCase()">
              <div class="payment-header">
                <div class="payment-info">
                  <h3>{{ getPaymentTitle(payment) }}</h3>
                  <span class="payment-status" [class]="'status-' + payment.status.toLowerCase()">
                    {{ getStatusLabel(payment.status) }}
                  </span>
                </div>
                <div class="payment-amount">
                  {{ payment.amount }} MAD
                </div>
              </div>

              <div class="payment-details">
                <div class="detail-item">
                  <i class="fas fa-calendar"></i>
                  <span>{{ formatDate(payment.createdAt) }}</span>
                </div>
                <div class="detail-item">
                  <i class="fas fa-credit-card"></i>
                  <span>{{ getPaymentMethodLabel(payment.paymentMethod) }}</span>
                </div>
                @if (payment.validatedAt) {
                  <div class="detail-item">
                    <i class="fas fa-check-circle"></i>
                    <span>Validé le {{ formatDate(payment.validatedAt) }}</span>
                  </div>
                }
                @if (payment.status === 'PENDING' && payment.paymentMethod === 'CASH') {
                  <div class="detail-item warning">
                    <i class="fas fa-clock"></i>
                    <span>En attente de validation par le responsable finance</span>
                  </div>
                }
              </div>

              @if (payment.status === 'PENDING' && payment.paymentMethod === 'CASH') {
                <div class="payment-actions">
                  <button class="btn-warning" disabled>
                    <i class="fas fa-hourglass-half"></i>
                    Validation en cours
                  </button>
                </div>
              }
            </div>
          }

          @if (filteredPayments.length === 0) {
            <div class="empty-state">
              <i class="fas fa-receipt"></i>
              <p>Aucun paiement trouvé</p>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .payment-history-page {
      max-width: 1000px;
      margin: 0 auto;
      padding: 2rem;
    }

    .page-header {
      margin-bottom: 2.5rem;

      h1 {
        font-size: 2.5rem;
        font-weight: 700;
        color: #333;
        margin-bottom: 0.5rem;
      }

      .subtitle {
        color: #666;
        font-size: 1.1rem;
      }
    }

    .payments-summary {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2rem;
    }

    .summary-card {
      background: white;
      border-radius: 12px;
      padding: 1.5rem;
      box-shadow: 0 4px 16px rgba(0,0,0,0.1);
      text-align: center;
    }

    .summary-label {
      display: block;
      font-size: 0.9rem;
      color: #666;
      margin-bottom: 0.5rem;
    }

    .summary-value {
      display: block;
      font-size: 2rem;
      font-weight: 700;
      color: #87CEEB;

      &.pending {
        color: #FFA502;
      }
    }

    .filters-bar {
      display: flex;
      gap: 1rem;
      margin-bottom: 2rem;
    }

    .filter-select {
      padding: 0.75rem 1rem;
      border: 2px solid #e0e0e0;
      border-radius: 8px;
      font-size: 1rem;
      min-width: 200px;
    }

    .loading,
    .empty-state,
    .error-message {
      text-align: center;
      padding: 4rem 2rem;
      color: #666;

      i {
        font-size: 3rem;
        margin-bottom: 1rem;
        color: #87CEEB;
      }
    }

    .error-message {
      background: rgba(255, 71, 87, 0.1);
      border-radius: 12px;
      color: #FF4757;

      i {
        color: #FF4757;
      }
    }

    .payments-list {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .payment-card {
      background: white;
      border-radius: 12px;
      box-shadow: 0 4px 16px rgba(0,0,0,0.1);
      padding: 2rem;
      border-left: 4px solid #e0e0e0;
      transition: all 0.3s ease;

      &:hover {
        box-shadow: 0 8px 24px rgba(0,0,0,0.15);
      }

      &.status-validated {
        border-left-color: #2ED573;
      }

      &.status-pending {
        border-left-color: #FFA502;
      }

      &.status-failed {
        border-left-color: #FF4757;
      }
    }

    .payment-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1.5rem;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .payment-info {
      flex: 1;

      h3 {
        font-size: 1.5rem;
        font-weight: 600;
        color: #333;
        margin-bottom: 0.75rem;
      }
    }

    .payment-status {
      padding: 0.4rem 0.75rem;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      display: inline-block;

      &.status-validated {
        background: rgba(46, 213, 115, 0.1);
        color: #2ED573;
      }

      &.status-pending {
        background: rgba(255, 165, 2, 0.1);
        color: #FFA502;
      }

      &.status-failed {
        background: rgba(255, 71, 87, 0.1);
        color: #FF4757;
      }
    }

    .payment-amount {
      font-size: 1.75rem;
      font-weight: 700;
      color: #87CEEB;
      white-space: nowrap;
    }

    .payment-details {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      padding-top: 1.5rem;
      border-top: 1px solid #e0e0e0;
    }

    .detail-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      color: #666;
      font-size: 0.9rem;

      i {
        color: #87CEEB;
        width: 20px;
      }

      &.warning i {
        color: #FFA502;
      }
    }

    .payment-actions {
      margin-top: 1.5rem;
      text-align: right;
    }

    .btn-warning {
      padding: 0.5rem 1rem;
      background: rgba(255, 165, 2, 0.1);
      border: 1px solid #FFA502;
      border-radius: 20px;
      color: #FFA502;
      font-size: 0.85rem;
      cursor: not-allowed;
    }

    @media (max-width: 768px) {
      .payment-history-page {
        padding: 1rem;
      }

      .payment-header {
        flex-direction: column;
      }

      .filters-bar {
        flex-direction: column;
      }

      .filter-select {
        width: 100%;
      }
    }
  `]
})
export class PaymentHistoryComponent implements OnInit {
  private readonly paymentService = inject(PaymentService);
  readonly auth = inject(AuthService);

  allPayments: PaymentResponse[] = [];
  filteredPayments: PaymentResponse[] = [];
  loading = true;
  error = '';

  // Filtres
  statusFilter: string = '';
  methodFilter: string = '';

  // Statistiques
  totalPaid: number = 0;
  pendingAmount: number = 0;

  ngOnInit(): void {
    if (!this.auth.isLoggedIn()) {
      this.error = 'Vous devez être connecté pour voir vos paiements';
      this.loading = false;
      return;
    }
    this.loadPayments();
  }

  loadPayments(): void {
    this.loading = true;
    this.error = '';

    this.paymentService.getMy().subscribe({
      next: (data) => {
        this.allPayments = (data || []).sort((a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        this.calculateStats();
        this.filterPayments();
        this.loading = false;
      },
      error: (e) => {
        console.error('Error loading payments:', e);
        this.allPayments = [];
        this.filteredPayments = [];
        this.loading = false;

        if (e.status === 0) {
          this.error = 'Impossible de charger les paiements. Vérifiez que le backend est démarré.';
        } else if (e.status === 401 || e.status === 403) {
          this.error = 'Vous devez être connecté pour voir vos paiements';
        } else {
          this.error = `Erreur lors du chargement (code: ${e.status || 'UNKNOWN'})`;
        }
      }
    });
  }

  calculateStats(): void {
    this.totalPaid = this.allPayments
      .filter(p => p.status === 'VALIDATED')
      .reduce((sum, p) => sum + parseFloat(p.amount.toString()), 0);

    this.pendingAmount = this.allPayments
      .filter(p => p.status === 'PENDING')
      .reduce((sum, p) => sum + parseFloat(p.amount.toString()), 0);
  }

  filterPayments(): void {
    this.filteredPayments = this.allPayments.filter(p => {
      // Filtre par statut
      if (this.statusFilter && p.status !== this.statusFilter) {
        return false;
      }
      // Filtre par méthode de paiement
      if (this.methodFilter && p.paymentMethod !== this.methodFilter) {
        return false;
      }
      return true;
    });
  }

  getPaymentTitle(payment: PaymentResponse): string {
    if (payment.eventTitle) {
      return `Événement: ${payment.eventTitle}`;
    }
    if (payment.entityType === 'MEMBERSHIP_FEE' || payment.paymentType === 'MEMBERSHIP_FEE') {
      return 'Cotisation club';
    }
    return 'Paiement';
  }

  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      'VALIDATED': 'Validé',
      'PENDING': 'En attente',
      'FAILED': 'Échoué'
    };
    return labels[status] || status;
  }

  getPaymentMethodLabel(method: string): string {
    const labels: Record<string, string> = {
      'CARD': 'Carte bancaire',
      'CASH': 'Espèces'
    };
    return labels[method] || method;
  }

  formatDate(dateStr: string): string {
    try {
      return new Date(dateStr).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateStr;
    }
  }
}
