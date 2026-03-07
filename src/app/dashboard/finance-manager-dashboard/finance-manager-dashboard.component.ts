import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PaymentService, PaymentResponse } from '../../core/services/payment.service';
import { ClubService } from '../../core/services/club.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-finance-manager-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="finance-dashboard">
      <div class="dashboard-header">
        <h1>Gestion Financière</h1>
        <div class="header-actions">
          <div class="period-selector">
            <select [(ngModel)]="selectedPeriod" (change)="loadFinancialData()">
              <option value="month">Ce mois</option>
              <option value="quarter">Ce trimestre</option>
              <option value="year">Cette année</option>
              <option value="all">Tout</option>
            </select>
          </div>
          <button class="btn-primary" (click)="exportFinancialReport()">
            <i class="fas fa-file-export"></i>
            <span>Exporter</span>
          </button>
        </div>
      </div>

      <!-- Statistiques financières -->
      <div class="financial-stats">
        <div class="stat-card">
          <div class="stat-header">
            <i class="fas fa-money-bill-wave"></i>
            <h3>Revenus totaux</h3>
          </div>
          <div class="stat-value">{{ totalRevenue | number:'1.2-2' }} MAD</div>
          <div class="stat-change" [class.positive]="revenueChange >= 0">
            {{ revenueChange >= 0 ? '+' : '' }}{{ revenueChange }}% vs période précédente
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-header">
            <i class="fas fa-cash-register"></i>
            <h3>Paiements en attente</h3>
          </div>
          <div class="stat-value">{{ pendingPayments }} paiements</div>
          <div class="stat-amount">{{ pendingAmount | number:'1.2-2' }} MAD</div>
        </div>

        <div class="stat-card">
          <div class="stat-header">
            <i class="fas fa-chart-pie"></i>
            <h3>Répartition</h3>
          </div>
          <div class="stat-chart">
            <div class="chart-legend">
              <div class="legend-item">
                <span class="dot membership"></span>
                <span>Cotisations: {{ revenueBreakdown.membership }}%</span>
              </div>
              <div class="legend-item">
                <span class="dot events"></span>
                <span>Événements: {{ revenueBreakdown.events }}%</span>
              </div>
            </div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-header">
            <i class="fas fa-calendar-check"></i>
            <h3>À valider (espèces)</h3>
          </div>
          <div class="stat-value">{{ cashPaymentsToValidate }}</div>
          <button class="btn-secondary" (click)="showCashPaymentsModal = true">
            <i class="fas fa-check-circle"></i>
            <span>Valider</span>
          </button>
        </div>
      </div>

      <!-- Onglets -->
      <div class="finance-tabs">
        <button
          [class.active]="activeTab === 'payments'"
          (click)="activeTab = 'payments'">
          <i class="fas fa-list"></i>
          <span>Tous les paiements</span>
        </button>
        <button
          [class.active]="activeTab === 'pending'"
          (click)="activeTab = 'pending'">
          <i class="fas fa-clock"></i>
          <span>En attente</span>
          @if (pendingPayments > 0) {
            <span class="badge">{{ pendingPayments }}</span>
          }
        </button>
        <button
          [class.active]="activeTab === 'cash'"
          (click)="activeTab = 'cash'">
          <i class="fas fa-money-bill"></i>
          <span>Paiements en espèces</span>
        </button>
        <button
          [class.active]="activeTab === 'refunds'"
          (click)="activeTab = 'refunds'">
          <i class="fas fa-exchange-alt"></i>
          <span>Remboursements</span>
        </button>
        <button
          [class.active]="activeTab === 'reports'"
          (click)="activeTab = 'reports'">
          <i class="fas fa-chart-bar"></i>
          <span>Analytique</span>
        </button>
      </div>

      <!-- Contenu des onglets -->
      <div class="tab-content">
        <!-- Tous les paiements -->
        @if (activeTab === 'payments') {
          <div class="payments-section">
            <div class="section-toolbar">
              <div class="search-filter">
                <input
                  type="text"
                  placeholder="Rechercher..."
                  [(ngModel)]="paymentSearch"
                  (input)="filterPayments()"
                >
                <select [(ngModel)]="paymentTypeFilter" (change)="filterPayments()">
                  <option value="">Tous les types</option>
                  <option value="MEMBERSHIP_FEE">Cotisations</option>
                  <option value="EVENT_FEE">Événements</option>
                </select>
                <select [(ngModel)]="paymentStatusFilter" (change)="filterPayments()">
                  <option value="">Tous les statuts</option>
                  <option value="VALIDATED">Validés</option>
                  <option value="PENDING">En attente</option>
                  <option value="FAILED">Échoués</option>
                </select>
              </div>
              <div class="total-display">
                Total: {{ filteredPaymentsTotal | number:'1.2-2' }} MAD
              </div>
            </div>

            <div class="payments-table">
              <table>
                <thead>
                <tr>
                  <th>Date</th>
                  <th>Étudiant</th>
                  <th>Type</th>
                  <th>Montant</th>
                  <th>Statut</th>
                  <th>Méthode</th>
                  <th>Actions</th>
                </tr>
                </thead>
                <tbody>
                  @for (payment of paginatedPayments; track payment.id) {
                    <tr>
                      <td>{{ formatDate(payment.createdAt) }}</td>
                      <td>{{ payment.studentName }}</td>
                      <td>
                        <span class="type-badge" [class]="getPaymentTypeClass(payment)">
                          {{ getPaymentTypeLabel(payment) }}
                        </span>
                      </td>
                      <td class="amount">{{ payment.amount }} MAD</td>
                      <td>
                        <span class="status-badge" [class]="payment.status.toLowerCase()">
                          {{ getPaymentStatusLabel(payment.status) }}
                        </span>
                      </td>
                      <td>{{ payment.paymentMethod || '—' }}</td>
                      <td>
                        <div class="payment-actions">
                          <button class="btn-icon" (click)="viewPaymentDetails(payment)">
                            <i class="fas fa-eye"></i>
                          </button>
                          @if (payment.status === 'PENDING' && payment.paymentMethod === 'CASH') {
                            <button class="btn-icon success" (click)="validatePayment(payment)">
                              <i class="fas fa-check"></i>
                            </button>
                          }
                          @if (payment.status === 'VALIDATED') {
                            <button class="btn-icon warning" (click)="refundPayment(payment)">
                              <i class="fas fa-undo"></i>
                            </button>
                          }
                        </div>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>

            <!-- Pagination -->
            @if (filteredPayments.length > pageSize) {
              <div class="pagination">
                <button
                  class="page-btn"
                  [disabled]="currentPage === 0"
                  (click)="previousPage()">
                  <i class="fas fa-chevron-left"></i>
                </button>
                <span class="page-info">
                  Page {{ currentPage + 1 }} sur {{ totalPages }}
                </span>
                <button
                  class="page-btn"
                  [disabled]="currentPage >= totalPages - 1"
                  (click)="nextPage()">
                  <i class="fas fa-chevron-right"></i>
                </button>
              </div>
            }
          </div>
        }

        <!-- Paiements en attente -->
        @if (activeTab === 'pending') {
          <div class="pending-section">
            <h3>Paiements en attente de validation</h3>
            @if (pendingPaymentsList.length === 0) {
              <div class="empty-state">
                <i class="fas fa-check-circle"></i>
                <p>Aucun paiement en attente</p>
              </div>
            } @else {
              <div class="pending-list">
                @for (payment of pendingPaymentsList; track payment.id) {
                  <div class="pending-card">
                    <div class="pending-info">
                      <div class="user-info">
                        <div class="avatar">
                          {{ getInitialsFromName(payment.studentName) }}
                        </div>
                        <div>
                          <strong>{{ payment.studentName }}</strong>
                          <span>{{ getPaymentTypeLabel(payment) }}</span>
                        </div>
                      </div>
                      <div class="payment-details">
                        <span class="amount">{{ payment.amount }} MAD</span>
                        <span class="date">Depuis {{ getDaysAgo(payment.createdAt) }} jours</span>
                      </div>
                    </div>
                    <div class="pending-actions">
                      @if (payment.paymentMethod === 'CASH') {
                        <button class="btn-success" (click)="validatePayment(payment)">
                          <i class="fas fa-check"></i>
                          <span>Valider</span>
                        </button>
                        <button class="btn-danger" (click)="rejectPayment(payment)">
                          <i class="fas fa-times"></i>
                          <span>Refuser</span>
                        </button>
                      } @else {
                        <button class="btn-secondary">
                          <i class="fas fa-clock"></i>
                          <span>En attente de paiement</span>
                        </button>
                      }
                    </div>
                  </div>
                }
              </div>
            }
          </div>
        }

        <!-- Paiements en espèces -->
        @if (activeTab === 'cash') {
          <div class="cash-section">
            <h3>Paiements en espèces</h3>
            <div class="cash-stats">
              <div class="cash-stat">
                <span class="label">À valider</span>
                <span class="value">{{ cashPaymentsToValidate }}</span>
              </div>
              <div class="cash-stat">
                <span class="label">Validés ce mois</span>
                <span class="value">{{ validatedCashThisMonth }}</span>
              </div>
              <div class="cash-stat">
                <span class="label">Montant total espèces</span>
                <span class="value">{{ totalCashAmount | number:'1.2-2' }} MAD</span>
              </div>
            </div>

            <div class="cash-payments-list">
              @for (payment of cashPayments; track payment.id) {
                <div class="cash-payment-item">
                  <div class="cash-info">
                    <div class="student-info">
                      <div class="avatar-small">
                        {{ getInitialsFromName(payment.studentName) }}
                      </div>
                      <div>
                        <strong>{{ payment.studentName }}</strong>
                        <span class="type">{{ getPaymentTypeLabel(payment) }}</span>
                      </div>
                    </div>
                    <div class="payment-info">
                      <span class="amount">{{ payment.amount }} MAD</span>
                      <span class="date">{{ formatDate(payment.createdAt) }}</span>
                    </div>
                  </div>
                  <div class="cash-actions">
                    @if (payment.status === 'PENDING') {
                      <button class="btn-sm success" (click)="validatePayment(payment)">
                        <i class="fas fa-check"></i>
                        Valider
                      </button>
                      <button class="btn-sm danger" (click)="rejectPayment(payment)">
                        <i class="fas fa-times"></i>
                        Refuser
                      </button>
                    } @else {
                      <span class="status-badge" [class]="payment.status.toLowerCase()">
                        {{ getPaymentStatusLabel(payment.status) }}
                      </span>
                    }
                  </div>
                </div>
              }
            </div>
          </div>
        }

        <!-- Analytique -->
        @if (activeTab === 'reports') {
          <div class="analytics-section">
            <div class="charts-row">
              <div class="chart-card">
                <h4>Revenus mensuels</h4>
                <div class="chart-placeholder">
                  <div class="chart-bars">
                    @for (month of monthlyRevenue; track month.month) {
                      <div class="bar-container">
                        <div
                          class="bar"
                          [style.height]="(month.amount / maxMonthlyRevenue * 100) + '%'"
                          [title]="month.amount + ' MAD'">
                        </div>
                        <span class="bar-label">{{ month.month }}</span>
                      </div>
                    }
                  </div>
                </div>
              </div>

              <div class="chart-card">
                <h4>Répartition par type</h4>
                <div class="chart-placeholder">
                  <div class="pie-chart-container">
                    <div class="pie-chart">
                      @for (item of revenueByType; track item.type; let i = $index) {
                        <div
                          class="pie-slice"
                          [style.transform]="'rotate(' + item.startAngle + 'deg)'"
                          [style.background]="item.color"
                          [style.clipPath]="'polygon(50% 50%, 50% 0%, ' + item.endPoint + ')'">
                        </div>
                      }
                    </div>
                    <div class="pie-legend">
                      @for (item of revenueByType; track item.type) {
                        <div class="legend-item">
                          <span class="color-dot" [style.background]="item.color"></span>
                          <span>{{ item.type }} ({{ item.percentage }}%)</span>
                        </div>
                      }
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Statistiques détaillées -->
            <div class="detailed-stats">
              <h4>Statistiques détaillées</h4>
              <div class="stats-grid">
                <div class="stat-item">
                  <span class="label">Taux de conversion</span>
                  <span class="value">{{ conversionRate }}%</span>
                </div>
                <div class="stat-item">
                  <span class="label">Panier moyen</span>
                  <span class="value">{{ averageCart | number:'1.2-2' }} MAD</span>
                </div>
                <div class="stat-item">
                  <span class="label">Paiements échoués</span>
                  <span class="value">{{ failedPaymentsCount }}</span>
                </div>
                <div class="stat-item">
                  <span class="label">Taux de remboursement</span>
                  <span class="value">{{ refundRate }}%</span>
                </div>
              </div>
            </div>
          </div>
        }
      </div>

      <!-- Modal validation paiements espèces -->
      @if (showCashPaymentsModal) {
        <div class="modal-overlay" (click)="closeModal()">
          <div class="modal-content" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <h3>Valider les paiements en espèces</h3>
              <button class="btn-close" (click)="closeModal()">
                <i class="fas fa-times"></i>
              </button>
            </div>
            <div class="modal-body">
              <div class="cash-payments-list">
                @for (payment of cashPayments; track payment.id) {
                  <div class="cash-payment-item">
                    <div class="payment-info">
                      <span class="student">{{ payment.studentName }}</span>
                      <span class="type">{{ getPaymentTypeLabel(payment) }}</span>
                      <span class="amount">{{ payment.amount }} MAD</span>
                    </div>
                    <div class="payment-actions">
                      <button class="btn-icon success" (click)="validateCashPayment(payment)">
                        <i class="fas fa-check"></i>
                      </button>
                      <button class="btn-icon danger" (click)="markCashPaymentAsFailed(payment)">
                        <i class="fas fa-times"></i>
                      </button>
                    </div>
                  </div>
                }
              </div>
              @if (cashPayments.length === 0) {
                <div class="empty-modal">
                  <i class="fas fa-money-bill-wave"></i>
                  <p>Aucun paiement en espèces à valider</p>
                </div>
              }
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .finance-dashboard {
      max-width: 1400px;
      margin: 0 auto;
      padding: 20px;
    }

    .dashboard-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .dashboard-header h1 {
      font-size: 2.5rem;
      font-weight: 700;
      color: #333;
      margin: 0;
    }

    .header-actions {
      display: flex;
      gap: 1rem;
      align-items: center;
    }

    .period-selector select {
      padding: 0.75rem 1rem;
      border: 2px solid #e0e0e0;
      border-radius: 8px;
      font-weight: 500;
      background: white;
    }

    .btn-primary {
      padding: 0.75rem 1.5rem;
      background: linear-gradient(135deg, #87CEEB, #5fa8d3);
      color: white;
      border: none;
      border-radius: 8px;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(135, 206, 235, 0.4);
    }

    .financial-stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2rem;
    }

    .stat-card {
      background: white;
      border-radius: 12px;
      padding: 1.5rem;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
      transition: all 0.3s ease;
    }

    .stat-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
    }

    .stat-header {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 1rem;
    }

    .stat-header i {
      font-size: 1.5rem;
      color: #87CEEB;
    }

    .stat-header h3 {
      font-size: 1rem;
      font-weight: 600;
      color: #666;
      margin: 0;
    }

    .stat-value {
      font-size: 2rem;
      font-weight: 700;
      color: #333;
      margin-bottom: 0.5rem;
    }

    .stat-change {
      font-size: 0.85rem;
    }

    .stat-change.positive {
      color: #2ED573;
    }

    .stat-change:not(.positive) {
      color: #FF4757;
    }

    .stat-amount {
      font-size: 1.25rem;
      font-weight: 600;
      color: #FFA502;
    }

    .chart-legend {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .legend-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.9rem;
    }

    .legend-item .dot {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      display: inline-block;
    }

    .legend-item .dot.membership {
      background: #87CEEB;
    }

    .legend-item .dot.events {
      background: #FFA502;
    }

    .btn-secondary {
      padding: 0.5rem 1rem;
      background: transparent;
      border: 2px solid #e0e0e0;
      border-radius: 8px;
      font-weight: 500;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .btn-secondary:hover {
      border-color: #87CEEB;
      color: #87CEEB;
    }

    .finance-tabs {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 2rem;
      background: white;
      padding: 0.5rem;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      overflow-x: auto;
    }

    .finance-tabs button {
      padding: 1rem 1.5rem;
      border: none;
      background: transparent;
      border-radius: 8px;
      display: flex;
      align-items: center;
      gap: 0.75rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      white-space: nowrap;
      position: relative;
    }

    .finance-tabs button:hover {
      background: rgba(135, 206, 235, 0.1);
    }

    .finance-tabs button.active {
      background: #87CEEB;
      color: white;
    }

    .finance-tabs button .badge {
      position: absolute;
      top: -8px;
      right: -8px;
      background: #FF4757;
      color: white;
      font-size: 0.7rem;
      padding: 0.25rem 0.5rem;
      border-radius: 10px;
      min-width: 20px;
      text-align: center;
    }

    .tab-content {
      background: white;
      border-radius: 12px;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
      padding: 2rem;
    }

    .section-toolbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .search-filter {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .search-filter input,
    .search-filter select {
      padding: 0.75rem 1rem;
      border: 2px solid #e0e0e0;
      border-radius: 8px;
      min-width: 200px;
    }

    .search-filter input {
      flex: 1;
      min-width: 300px;
    }

    .total-display {
      font-size: 1.25rem;
      font-weight: 700;
      color: #333;
      padding: 0.75rem 1.5rem;
      background: rgba(46, 213, 115, 0.1);
      border-radius: 8px;
    }

    .payments-table {
      overflow-x: auto;
      margin-bottom: 2rem;
    }

    .payments-table table {
      width: 100%;
      border-collapse: collapse;
    }

    .payments-table th {
      text-align: left;
      padding: 1rem;
      border-bottom: 2px solid #e0e0e0;
      font-weight: 600;
      color: #666;
      white-space: nowrap;
    }

    .payments-table td {
      padding: 1rem;
      border-bottom: 1px solid #e0e0e0;
      vertical-align: middle;
    }

    .payments-table tr:hover {
      background: rgba(135, 206, 235, 0.05);
    }

    .type-badge {
      padding: 0.4rem 0.75rem;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
    }

    .type-badge.membership_fee,
    .type-badge.membership {
      background: rgba(135, 206, 235, 0.1);
      color: #87CEEB;
    }

    .type-badge.event_fee,
    .type-badge.event_registration {
      background: rgba(255, 165, 2, 0.1);
      color: #FFA502;
    }

    .amount {
      font-weight: 600;
      color: #333;
    }

    .status-badge {
      padding: 0.4rem 0.75rem;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
    }

    .status-badge.validated {
      background: rgba(46, 213, 115, 0.1);
      color: #2ED573;
    }

    .status-badge.pending {
      background: rgba(255, 165, 2, 0.1);
      color: #FFA502;
    }

    .status-badge.failed {
      background: rgba(255, 71, 87, 0.1);
      color: #FF4757;
    }

    .payment-actions {
      display: flex;
      gap: 0.5rem;
    }

    .btn-icon {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: transparent;
      border: none;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .btn-icon:hover {
      background: rgba(0, 0, 0, 0.1);
    }

    .btn-icon.success:hover {
      background: rgba(46, 213, 115, 0.1);
      color: #2ED573;
    }

    .btn-icon.warning:hover {
      background: rgba(255, 165, 2, 0.1);
      color: #FFA502;
    }

    .btn-icon.danger:hover {
      background: rgba(255, 71, 87, 0.1);
      color: #FF4757;
    }

    .pagination {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 1rem;
      padding: 1.5rem;
    }

    .page-btn {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: #87CEEB;
      color: white;
      border: none;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .page-btn:hover:not(:disabled) {
      transform: scale(1.1);
    }

    .page-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .page-info {
      font-weight: 500;
      color: #666;
    }

    .pending-section h3 {
      margin-bottom: 1.5rem;
      color: #333;
    }

    .empty-state {
      text-align: center;
      padding: 3rem;
      color: #666;
    }

    .empty-state i {
      font-size: 3rem;
      margin-bottom: 1rem;
      color: #2ED573;
    }

    .pending-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .pending-card {
      background: #f8f9fa;
      border-radius: 12px;
      padding: 1.5rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .pending-info {
      display: flex;
      align-items: center;
      gap: 1.5rem;
      flex: 1;
    }

    .user-info {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .avatar {
      width: 45px;
      height: 45px;
      border-radius: 50%;
      background: linear-gradient(135deg, #87CEEB, #5fa8d3);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: 600;
      flex-shrink: 0;
    }

    .avatar-small {
      width: 35px;
      height: 35px;
      border-radius: 50%;
      background: linear-gradient(135deg, #87CEEB, #5fa8d3);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: 600;
      font-size: 0.9rem;
    }

    .payment-details {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .payment-details .amount {
      font-size: 1.25rem;
      font-weight: 700;
      color: #333;
    }

    .payment-details .date {
      font-size: 0.85rem;
      color: #666;
    }

    .pending-actions {
      display: flex;
      gap: 0.5rem;
    }

    .btn-success,
    .btn-danger,
    .btn-sm {
      padding: 0.75rem 1.5rem;
      border-radius: 8px;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      cursor: pointer;
      border: none;
      transition: all 0.3s ease;
    }

    .btn-sm {
      padding: 0.5rem 1rem;
      font-size: 0.9rem;
    }

    .btn-success {
      background: #2ED573;
      color: white;
    }

    .btn-success:hover {
      background: #26c965;
    }

    .btn-danger {
      background: #FF4757;
      color: white;
    }

    .btn-danger:hover {
      background: #ee3d4f;
    }

    .cash-section {
      margin-top: 1rem;
    }

    .cash-stats {
      display: flex;
      gap: 2rem;
      margin-bottom: 2rem;
      padding: 1.5rem;
      background: #f8f9fa;
      border-radius: 12px;
    }

    .cash-stat {
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    .cash-stat .label {
      font-size: 0.9rem;
      color: #666;
      margin-bottom: 0.5rem;
    }

    .cash-stat .value {
      font-size: 1.5rem;
      font-weight: 700;
      color: #333;
    }

    .cash-payments-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .cash-payment-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem;
      background: white;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
    }

    .cash-info {
      display: flex;
      align-items: center;
      gap: 1.5rem;
    }

    .student-info {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .analytics-section .charts-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
      gap: 2rem;
      margin-bottom: 2rem;
    }

    .chart-card {
      background: white;
      border: 1px solid #e0e0e0;
      border-radius: 12px;
      padding: 1.5rem;
    }

    .chart-card h4 {
      margin: 0 0 1rem 0;
      color: #333;
    }

    .chart-placeholder {
      height: 250px;
      display: flex;
      flex-direction: column;
    }

    .chart-bars {
      display: flex;
      height: 200px;
      align-items: flex-end;
      gap: 2rem;
      padding: 1rem;
      border-bottom: 1px solid #e0e0e0;
    }

    .bar-container {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      height: 100%;
    }

    .bar {
      width: 30px;
      background: #87CEEB;
      border-radius: 4px 4px 0 0;
      transition: all 0.3s ease;
      min-height: 1px;
    }

    .bar:hover {
      background: #5fa8d3;
    }

    .bar-label {
      margin-top: 0.5rem;
      font-size: 0.8rem;
      color: #666;
      text-align: center;
    }

    .pie-chart-container {
      display: flex;
      gap: 2rem;
      align-items: center;
    }

    .pie-chart {
      width: 200px;
      height: 200px;
      border-radius: 50%;
      position: relative;
      overflow: hidden;
    }

    .pie-slice {
      position: absolute;
      width: 100%;
      height: 100%;
      transform-origin: center;
      clip-path: polygon(50% 50%, 50% 0%, 100% 0%, 100% 100%, 50% 50%);
    }

    .detailed-stats {
      margin-top: 2rem;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1.5rem;
    }

    .stat-item {
      background: #f8f9fa;
      border-radius: 12px;
      padding: 1.5rem;
      text-align: center;
    }

    .stat-item .label {
      display: block;
      font-size: 0.9rem;
      color: #666;
      margin-bottom: 0.5rem;
    }

    .stat-item .value {
      display: block;
      font-size: 1.75rem;
      font-weight: 700;
      color: #333;
    }

    /* Modal */
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      padding: 2rem;
    }

    .modal-content {
      background: white;
      border-radius: 12px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
      max-width: 800px;
      width: 100%;
      max-height: 80vh;
      overflow-y: auto;
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1.5rem 2rem;
      border-bottom: 1px solid #e0e0e0;
    }

    .modal-header h3 {
      margin: 0;
    }

    .modal-header .btn-close {
      background: transparent;
      border: none;
      cursor: pointer;
      color: #666;
      font-size: 1.5rem;
    }

    .modal-body {
      padding: 2rem;
    }

    .empty-modal {
      text-align: center;
      padding: 3rem;
      color: #666;
    }

    .empty-modal i {
      font-size: 3rem;
      margin-bottom: 1rem;
      color: #FFA502;
    }

    @media (max-width: 768px) {
      .dashboard-header {
        flex-direction: column;
        align-items: stretch;
      }

      .financial-stats {
        grid-template-columns: 1fr;
      }

      .finance-tabs {
        flex-wrap: wrap;
      }

      .section-toolbar {
        flex-direction: column;
        align-items: stretch;
      }

      .search-filter input,
      .search-filter select {
        min-width: 100%;
      }

      .analytics-section .charts-row {
        grid-template-columns: 1fr;
      }

      .pending-card {
        flex-direction: column;
        align-items: stretch;
      }

      .pending-actions {
        width: 100%;
        justify-content: center;
      }
    }
  `]
})

export class FinanceManagerDashboardComponent implements OnInit {
  private readonly paymentService = inject(PaymentService);
  private readonly clubService = inject(ClubService);
  private readonly auth = inject(AuthService);

  // États et données
  activeTab: 'payments' | 'pending' | 'cash' | 'refunds' | 'reports' = 'payments';
  selectedPeriod: string = 'month';
  currentClubId: number | null = null; // Stocker l'ID du club

  // Paiements
  allPayments: PaymentResponse[] = [];
  filteredPayments: PaymentResponse[] = [];
  pendingPaymentsList: PaymentResponse[] = [];
  cashPayments: PaymentResponse[] = [];

  // Filtres
  paymentSearch: string = '';
  paymentTypeFilter: string = '';
  paymentStatusFilter: string = '';

  // Pagination
  currentPage: number = 0;
  pageSize: number = 20;
  totalPages: number = 1;

  // Statistiques
  totalRevenue: number = 0;
  pendingPayments: number = 0;
  pendingAmount: number = 0;
  cashPaymentsToValidate: number = 0;
  validatedCashThisMonth: number = 15;
  totalCashAmount: number = 4500;
  revenueChange: number = 5.2;
  revenueBreakdown = {
    membership: 65,
    events: 35
  };
  monthlyRevenue = [
    { month: 'Jan', amount: 12500 },
    { month: 'Fév', amount: 11800 },
    { month: 'Mar', amount: 14200 },
    { month: 'Avr', amount: 13100 },
    { month: 'Mai', amount: 15600 },
    { month: 'Jun', amount: 14900 }
  ];
  revenueByType = [
    { type: 'Cotisations', amount: 45000, percentage: 65, color: '#87CEEB', startAngle: 0, endPoint: '100% 0%, 100% 100%, 50% 50%' },
    { type: 'Événements', amount: 24500, percentage: 35, color: '#FFA502', startAngle: 234, endPoint: '50% 0%, 100% 0%, 100% 100%, 50% 50%' }
  ];
  conversionRate: number = 78.5;
  averageCart: number = 245.75;
  failedPaymentsCount: number = 12;
  refundRate: number = 2.3;

  // Modale
  showCashPaymentsModal: boolean = false;

  // Pour stocker le total filtré
  private _filteredPaymentsTotal: number = 0;

  ngOnInit(): void {
    this.getCurrentUserClub();
  }

  /**
   * Récupérer l'ID du club du responsable finance
   */
  private getCurrentUserClub(): void {
    const user = this.auth.getCurrentUserData();

    // Vérifier si l'utilisateur a un clubId (à adapter selon ta structure)
    if (user && (user as any).clubId) {
      this.currentClubId = (user as any).clubId;
      console.log('Club ID du responsable finance:', this.currentClubId);
      this.loadFinancialData();
    } else {
      console.error('Club ID non trouvé pour le responsable finance');
      // Fallback: utiliser getAll() si pas de clubId
      this.loadAllPayments();
    }
  }

  /**
   * Charger les paiements du club (si clubId disponible)
   */
  loadFinancialData(): void {
    if (!this.currentClubId) {
      this.loadAllPayments();
      return;
    }

    // Charger uniquement les paiements du club
    this.paymentService.getByClub(this.currentClubId).subscribe({
      next: (payments: PaymentResponse[]) => {
        this.allPayments = payments || [];
        this.calculateStatistics();
        this.filterPayments();
        this.loadPendingPayments();
        this.loadCashPayments();
        console.log(`${this.allPayments.length} paiements chargés pour le club ${this.currentClubId}`);
      },
      error: (e: any) => {
        console.error('Erreur chargement paiements du club:', e);
        // Fallback: utiliser getAll() en cas d'erreur
        this.loadAllPayments();
      }
    });
  }

  /**
   * Fallback: charger tous les paiements (si getByClub n'existe pas)
   */
  private loadAllPayments(): void {
    console.log('Fallback: chargement de tous les paiements');
    this.paymentService.getAll().subscribe({
      next: (payments: PaymentResponse[]) => {
        this.allPayments = payments || [];
        this.calculateStatistics();
        this.filterPayments();
        this.loadPendingPayments();
        this.loadCashPayments();
      },
      error: (e: any) => console.error('Erreur chargement paiements:', e)
    });
  }

  private calculateStatistics(): void {
    // Calculer les statistiques financières
    this.totalRevenue = this.allPayments
      .filter(p => p.status === 'VALIDATED')
      .reduce((sum, p) => sum + parseFloat(p.amount.toString()), 0);

    this.pendingPaymentsList = this.allPayments.filter(p => p.status === 'PENDING');
    this.pendingPayments = this.pendingPaymentsList.length;

    this.pendingAmount = this.pendingPaymentsList
      .reduce((sum, p) => sum + parseFloat(p.amount.toString()), 0);

    this.cashPaymentsToValidate = this.allPayments
      .filter(p => p.status === 'PENDING' && p.paymentMethod === 'CASH')
      .length;
  }

  private loadPendingPayments(): void {
    this.pendingPaymentsList = this.allPayments.filter(p => p.status === 'PENDING');
  }

  private loadCashPayments(): void {
    this.cashPayments = this.allPayments
      .filter(p => p.paymentMethod === 'CASH' && p.status === 'PENDING');
  }

  filterPayments(): void {
    let filtered = [...this.allPayments];

    // Filtrer par recherche
    if (this.paymentSearch) {
      const searchLower = this.paymentSearch.toLowerCase();
      filtered = filtered.filter(p =>
        (p.studentName?.toLowerCase().includes(searchLower) || false) ||
        (p.eventTitle?.toLowerCase().includes(searchLower) || false) ||
        (p.entityType?.toLowerCase().includes(searchLower) || false) ||
        (p.paymentType?.toLowerCase().includes(searchLower) || false)
      );
    }

    // Filtrer par type
    if (this.paymentTypeFilter) {
      filtered = filtered.filter(p =>
        p.entityType === this.paymentTypeFilter ||
        p.paymentType === this.paymentTypeFilter
      );
    }

    // Filtrer par statut
    if (this.paymentStatusFilter) {
      filtered = filtered.filter(p => p.status === this.paymentStatusFilter);
    }

    this.filteredPayments = filtered;
    this.calculateFilteredTotal();
    this.updatePagination();
  }

  private calculateFilteredTotal(): void {
    this._filteredPaymentsTotal = this.filteredPayments
      .filter(p => p.status === 'VALIDATED')
      .reduce((sum, p) => sum + parseFloat(p.amount.toString()), 0);
  }

  private updatePagination(): void {
    this.totalPages = Math.ceil(this.filteredPayments.length / this.pageSize);
    this.currentPage = 0;
  }

  get filteredPaymentsTotal(): number {
    return this._filteredPaymentsTotal;
  }

  get paginatedPayments(): PaymentResponse[] {
    const start = this.currentPage * this.pageSize;
    const end = start + this.pageSize;
    return this.filteredPayments.slice(start, end);
  }

  previousPage(): void {
    if (this.currentPage > 0) {
      this.currentPage--;
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages - 1) {
      this.currentPage++;
    }
  }

  // Méthodes utilitaires
  getPaymentTypeLabel(payment: PaymentResponse): string {
    if (payment.entityType) {
      const labels: Record<string, string> = {
        'MEMBERSHIP_FEE': 'Cotisation',
        'EVENT_FEE': 'Événement',
        'MEMBERSHIP': 'Cotisation',
        'EVENT_REGISTRATION': 'Événement'
      };
      return labels[payment.entityType] || payment.entityType;
    }
    if (payment.paymentType) {
      const labels: Record<string, string> = {
        'MEMBERSHIP_FEE': 'Cotisation',
        'EVENT_FEE': 'Événement',
        'MEMBERSHIP': 'Cotisation',
        'EVENT_REGISTRATION': 'Événement'
      };
      return labels[payment.paymentType] || payment.paymentType;
    }
    return payment.eventTitle ? 'Événement' : 'Cotisation';
  }

  getPaymentTypeClass(payment: PaymentResponse): string {
    const type = payment.entityType || payment.paymentType || '';
    if (type.includes('MEMBERSHIP')) return 'membership';
    if (type.includes('EVENT')) return 'event';
    return 'other';
  }

  getPaymentStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      'VALIDATED': 'Validé',
      'PENDING': 'En attente',
      'FAILED': 'Échoué',
      'REFUNDED': 'Remboursé'
    };
    return labels[status] || status;
  }

  getInitialsFromName(fullName: string): string {
    if (!fullName) return '??';
    const parts = fullName.split(' ');
    if (parts.length >= 2) {
      return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
    }
    return fullName.substring(0, 2).toUpperCase();
  }

  // Remplace la méthode formatDate() par celle-ci :

  formatDate(dateStr: string): string {
    if (!dateStr) return '—';

    try {
      // Essayer de parser la date
      const date = new Date(dateStr);

      // Vérifier si la date est valide
      if (isNaN(date.getTime())) {
        console.warn('Date invalide:', dateStr);
        return 'Date invalide';
      }

      return date.toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
    } catch (error) {
      console.error('Erreur parsing date:', dateStr, error);
      return '—';
    }
  }

  getDaysAgo(dateStr: string): number {
    try {
      const date = new Date(dateStr);
      const now = new Date();
      const diffTime = Math.abs(now.getTime() - date.getTime());
      return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    } catch {
      return 0;
    }
  }

  get maxMonthlyRevenue(): number {
    return Math.max(...this.monthlyRevenue.map(m => m.amount));
  }

  // Méthodes d'actions
  viewPaymentDetails(payment: PaymentResponse): void {
    console.log('Détails paiement:', payment);
  }

  validatePayment(payment: PaymentResponse): void {
    if (confirm(`Valider le paiement de ${payment.amount} MAD ?`)) {
      this.paymentService.validateCashPayment(payment.id).subscribe({
        next: () => {
          alert('Paiement validé avec succès');
          this.loadFinancialData();
        },
        error: (e: any) => alert('Erreur lors de la validation: ' + e.error?.message)
      });
    }
  }

  refundPayment(payment: PaymentResponse): void {
    const reason = prompt('Raison du remboursement:');
    if (reason) {
      this.paymentService.refundPayment(payment.id, reason).subscribe({
        next: () => {
          alert('Remboursement initié avec succès');
          this.loadFinancialData();
        },
        error: (e: any) => alert('Erreur lors du remboursement: ' + e.error?.message)
      });
    }
  }

  rejectPayment(payment: PaymentResponse): void {
    if (confirm(`Refuser le paiement de ${payment.amount} MAD ?`)) {
      this.paymentService.rejectPayment(payment.id).subscribe({
        next: () => {
          alert('Paiement refusé');
          this.loadFinancialData();
        },
        error: (e: any) => alert('Erreur lors du rejet: ' + e.error?.message)
      });
    }
  }

  validateCashPayment(payment: PaymentResponse): void {
    this.paymentService.validateCashPayment(payment.id).subscribe({
      next: () => {
        alert('Paiement en espèces validé');
        this.loadFinancialData();
        this.loadCashPayments();
      },
      error: (e: any) => alert('Erreur: ' + e.error?.message)
    });
  }

  markCashPaymentAsFailed(payment: PaymentResponse): void {
    if (confirm(`Marquer le paiement comme échoué ?`)) {
      this.paymentService.markAsFailed(payment.id).subscribe({
        next: () => {
          alert('Paiement marqué comme échoué');
          this.loadFinancialData();
          this.loadCashPayments();
        },
        error: (e: any) => alert('Erreur: ' + e.error?.message)
      });
    }
  }

  exportFinancialReport(): void {
    this.paymentService.exportFinancialReport(this.selectedPeriod).subscribe({
      next: (blob: Blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `rapport-financier-${new Date().toISOString().split('T')[0]}.pdf`;
        a.click();
        window.URL.revokeObjectURL(url);
      },
      error: (e: any) => alert('Erreur lors de l\'export: ' + e.error?.message)
    });
  }

  closeModal(): void {
    this.showCashPaymentsModal = false;
  }
}
