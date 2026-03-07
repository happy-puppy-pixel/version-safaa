import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TicketService, TicketResponse } from '../../core/services/ticket.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-my-tickets',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="tickets-page">
      <div class="page-header">
        <h1>Mes tickets</h1>
        <p class="subtitle">Gérez vos tickets d'événements</p>
      </div>

      @if (loading) {
        <div class="loading">
          <i class="fas fa-spinner fa-spin"></i>
          <p>Chargement de vos tickets...</p>
        </div>
      }

      @if (error) {
        <div class="error-message">
          <i class="fas fa-exclamation-circle"></i>
          <p>{{ error }}</p>
        </div>
      }

      @if (!loading && !error) {
        <div class="tickets-grid">
          @for (ticket of tickets; track ticket.id) {
            <div class="ticket-card" [class.used]="ticket.status === 'USED'">
              <div class="ticket-header">
                <div class="ticket-info">
                  <h3>{{ ticket.eventTitle }}</h3>
                  <span class="ticket-status" [class]="'status-' + ticket.status.toLowerCase()">
                    {{ getStatusLabel(ticket.status) }}
                  </span>
                </div>
                <div class="ticket-qr">
                  <div class="qr-placeholder">
                    <i class="fas fa-qrcode"></i>
                  </div>
                </div>
              </div>

              <div class="ticket-details">
                <div class="detail-item">
                  <i class="fas fa-calendar"></i>
                  <span>{{ formatDate(ticket.eventDate) }}</span>
                </div>
                <div class="detail-item">
                  <i class="fas fa-map-marker-alt"></i>
                  <span>{{ ticket.eventLocation }}</span>
                </div>
                <div class="detail-item">
                  <i class="fas fa-user"></i>
                  <span>{{ ticket.studentName }}</span>
                </div>
                @if (ticket.usedAt) {
                  <div class="detail-item">
                    <i class="fas fa-check-circle"></i>
                    <span>Utilisé le {{ formatDate(ticket.usedAt) }}</span>
                  </div>
                }
              </div>

              <div class="ticket-actions">
                <button class="btn-download" (click)="downloadPdf(ticket.id)" [disabled]="downloading === ticket.id">
                  @if (downloading === ticket.id) {
                    <i class="fas fa-spinner fa-spin"></i>
                    <span>Téléchargement...</span>
                  } @else {
                    <i class="fas fa-download"></i>
                    <span>Télécharger PDF</span>
                  }
                </button>
                @if (ticket.status === 'VALID') {
                  <button class="btn-view-qr" (click)="showQRCode(ticket)">
                    <i class="fas fa-qrcode"></i>
                    <span>Voir QR Code</span>
                  </button>
                }
              </div>
            </div>
          }

          @if (tickets.length === 0) {
            <div class="empty-state">
              <i class="fas fa-ticket-alt"></i>
              <p>Vous n'avez aucun ticket</p>
              <a routerLink="/events" class="btn-browse-events">
                <i class="fas fa-calendar-alt"></i>
                <span>Voir les événements</span>
              </a>
            </div>
          }
        </div>
      }

      <!-- Modal QR Code -->
      @if (showQRModal && selectedTicket) {
        <div class="modal-overlay" (click)="closeQRModal()">
          <div class="modal-content qr-modal" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <h3>QR Code du ticket</h3>
              <button class="btn-close" (click)="closeQRModal()">
                <i class="fas fa-times"></i>
              </button>
            </div>
            <div class="modal-body">
              <div class="qr-display">
                <div class="qr-code-placeholder">
                  <i class="fas fa-qrcode"></i>
                  <p>Code: {{ selectedTicket.qrCode }}</p>
                </div>
              </div>
              <p class="qr-instruction">Présentez ce QR code à l'entrée de l'événement</p>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .tickets-page {
      max-width: 1200px;
    }

    .page-header {
      margin-bottom: 2.5rem;
      
      h1 {
        font-size: 2.5rem;
        font-weight: 700;
        color: var(--text);
        margin-bottom: 0.5rem;
      }
      
      .subtitle {
        color: var(--text-light);
        font-size: 1.1rem;
      }
    }

    .loading,
    .empty-state,
    .error-message {
      text-align: center;
      padding: 4rem 2rem;
      color: var(--text-light);
      
      i {
        font-size: 3rem;
        margin-bottom: 1rem;
        color: var(--accent);
      }
    }
    
    .error-message {
      background: rgba(255, 71, 87, 0.1);
      border-radius: var(--border-radius-lg);
      color: var(--danger);
      
      i {
        color: var(--danger);
      }
    }

    .tickets-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 2rem;
    }

    .ticket-card {
      background: var(--white);
      border-radius: var(--border-radius-lg);
      box-shadow: 0 4px 16px var(--shadow);
      padding: 2rem;
      transition: var(--transition);
      border-left: 4px solid var(--accent);
      
      &:hover {
        transform: translateY(-4px);
        box-shadow: 0 8px 24px var(--shadow-hover);
      }

      &.used {
        opacity: 0.7;
        border-left-color: var(--text-light);
      }
    }

    .ticket-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1.5rem;
      gap: 1rem;
    }

    .ticket-info {
      flex: 1;
      
      h3 {
        font-size: 1.5rem;
        font-weight: 600;
        color: var(--text);
        margin-bottom: 0.75rem;
      }
    }

    .ticket-status {
      padding: 0.4rem 0.75rem;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      display: inline-block;
      
      &.status-valid {
        background: rgba(46, 213, 115, 0.1);
        color: var(--success);
      }
      
      &.status-used {
        background: rgba(107, 114, 128, 0.1);
        color: var(--text-light);
      }
      
      &.status-cancelled {
        background: rgba(255, 71, 87, 0.1);
        color: var(--danger);
      }
    }

    .ticket-qr {
      .qr-placeholder {
        width: 80px;
        height: 80px;
        background: rgba(135, 206, 235, 0.1);
        border-radius: var(--border-radius);
        display: flex;
        align-items: center;
        justify-content: center;
        
        i {
          font-size: 2rem;
          color: var(--accent);
        }
      }
    }

    .ticket-details {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      margin-bottom: 1.5rem;
      padding-bottom: 1.5rem;
      border-bottom: 1px solid var(--border);
    }

    .detail-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      color: var(--text-light);
      font-size: 0.9rem;
      
      i {
        color: var(--accent);
        width: 20px;
      }
    }

    .ticket-actions {
      display: flex;
      gap: 0.75rem;
    }

    .btn-download,
    .btn-view-qr {
      flex: 1;
      padding: 0.875rem 1rem;
      border-radius: var(--border-radius);
      font-weight: 600;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      transition: var(--transition);
      cursor: pointer;
      border: none;
      font-family: inherit;
      
      &:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }
    }

    .btn-download {
      background: linear-gradient(135deg, var(--accent), var(--accent-dark));
      color: var(--white);
      
      &:hover:not(:disabled) {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(135, 206, 235, 0.4);
      }
    }

    .btn-view-qr {
      background: transparent;
      border: 2px solid var(--accent);
      color: var(--accent);
      
      &:hover {
        background: var(--accent);
        color: var(--white);
      }
    }

    .empty-state {
      grid-column: 1 / -1;
      
      .btn-browse-events {
        margin-top: 1.5rem;
        padding: 0.875rem 1.5rem;
        background: linear-gradient(135deg, var(--accent), var(--accent-dark));
        color: var(--white);
        border-radius: var(--border-radius);
        font-weight: 600;
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        text-decoration: none;
        transition: var(--transition);
        
        &:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(135, 206, 235, 0.4);
        }
      }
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
      background: var(--white);
      border-radius: var(--border-radius-lg);
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
      max-width: 500px;
      width: 100%;
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1.5rem 2rem;
      border-bottom: 1px solid var(--border);
      
      h3 {
        font-size: 1.5rem;
        font-weight: 600;
        color: var(--text);
        margin: 0;
      }

      .btn-close {
        background: transparent;
        border: none;
        color: var(--text-light);
        font-size: 1.5rem;
        cursor: pointer;
        padding: 0.5rem;
        transition: var(--transition);
        
        &:hover {
          color: var(--text);
        }
      }
    }

    .modal-body {
      padding: 2rem;
      text-align: center;
      
      .qr-display {
        margin-bottom: 1.5rem;
      }

      .qr-code-placeholder {
        width: 250px;
        height: 250px;
        margin: 0 auto;
        background: rgba(135, 206, 235, 0.1);
        border-radius: var(--border-radius-lg);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 1rem;
        padding: 2rem;
        
        i {
          font-size: 5rem;
          color: var(--accent);
        }
        
        p {
          font-family: 'Courier New', monospace;
          font-size: 0.9rem;
          color: var(--text);
          word-break: break-all;
          margin: 0;
        }
      }

      .qr-instruction {
        color: var(--text-light);
        font-size: 0.9rem;
        margin: 0;
      }
    }

    @media (max-width: 768px) {
      .tickets-grid {
        grid-template-columns: 1fr;
      }
      
      .ticket-actions {
        flex-direction: column;
      }
    }
  `]
})
export class MyTicketsComponent implements OnInit {
  private readonly ticketService = inject(TicketService);
  readonly auth = inject(AuthService);

  tickets: TicketResponse[] = [];
  loading = true;
  error = '';
  downloading: number | null = null;
  showQRModal = false;
  selectedTicket: TicketResponse | null = null;

  ngOnInit(): void {
    if (!this.auth.isLoggedIn()) {
      this.error = 'Vous devez être connecté pour voir vos tickets';
      this.loading = false;
      return;
    }
    this.loadTickets();
  }

  loadTickets(): void {
    this.loading = true;
    this.error = '';
    
    this.ticketService.getMy().subscribe({
      next: (data) => {
        this.tickets = data || [];
        this.loading = false;
      },
      error: (e) => {
        console.error('Error loading tickets:', e);
        this.tickets = [];
        this.loading = false;
        if (e.status === 0) {
          this.error = 'Impossible de charger les tickets. Vérifiez que le backend est démarré.';
        } else if (e.status === 401 || e.status === 403) {
          this.error = 'Vous devez être connecté pour voir vos tickets';
        } else if (e.status === 404 || e.status === 500) {
          this.error = 'L\'endpoint /api/tickets/my n\'est pas encore implémenté dans le backend. Cette fonctionnalité sera disponible une fois l\'endpoint créé.';
          console.error('Détails erreur:', e.error);
        } else {
          this.error = `Erreur lors du chargement (code: ${e.status || 'UNKNOWN'})`;
        }
      }
    });
  }

  downloadPdf(ticketId: number): void {
    this.downloading = ticketId;
    this.ticketService.downloadPdf(ticketId).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `ticket-${ticketId}.pdf`;
        link.click();
        window.URL.revokeObjectURL(url);
        this.downloading = null;
      },
      error: (e) => {
        console.error('Error downloading ticket PDF:', e);
        alert('Erreur lors du téléchargement du PDF');
        this.downloading = null;
      }
    });
  }

  showQRCode(ticket: TicketResponse): void {
    this.selectedTicket = ticket;
    this.showQRModal = true;
  }

  closeQRModal(): void {
    this.showQRModal = false;
    this.selectedTicket = null;
  }

  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      'VALID': 'Valide',
      'USED': 'Utilisé',
      'CANCELLED': 'Annulé'
    };
    return labels[status] || status;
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
