import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TicketService, TicketResponse } from '../../core/services/ticket.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-ticket-scan',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="scan-page">
      <div class="page-header">
        <h1>Scanner un ticket</h1>
        <p class="subtitle">Validez l'entrée d'un participant</p>
      </div>

      <div class="scan-container">
        <div class="scan-input-section">
          <div class="input-group">
            <label>
              <i class="fas fa-qrcode"></i>
              Code QR du ticket
            </label>
            <div class="input-wrapper">
              <input 
                type="text" 
                [(ngModel)]="qrCode" 
                placeholder="Scannez ou entrez le code QR"
                (keyup.enter)="validateTicket()"
                [disabled]="validating"
                #qrInput
              />
              <button class="btn-scan" (click)="validateTicket()" [disabled]="!qrCode || validating">
                @if (validating) {
                  <i class="fas fa-spinner fa-spin"></i>
                } @else {
                  <i class="fas fa-check"></i>
                }
                <span>Valider</span>
              </button>
            </div>
          </div>
        </div>

        @if (error) {
          <div class="error-message">
            <i class="fas fa-exclamation-circle"></i>
            <span>{{ error }}</span>
          </div>
        }

        @if (validatedTicket) {
          <div class="ticket-result" [class.valid]="validatedTicket.status === 'VALID'" [class.used]="validatedTicket.status === 'USED'">
            <div class="result-header">
              <i [class]="validatedTicket.status === 'VALID' ? 'fas fa-check-circle' : 'fas fa-times-circle'"></i>
              <h3>{{ validatedTicket.status === 'VALID' ? 'Ticket valide' : 'Ticket déjà utilisé' }}</h3>
            </div>
            <div class="result-details">
              <div class="detail-row">
                <span class="label">Événement:</span>
                <span class="value">{{ validatedTicket.eventTitle }}</span>
              </div>
              <div class="detail-row">
                <span class="label">Participant:</span>
                <span class="value">{{ validatedTicket.studentName }}</span>
              </div>
              <div class="detail-row">
                <span class="label">Email:</span>
                <span class="value">{{ validatedTicket.studentEmail }}</span>
              </div>
              <div class="detail-row">
                <span class="label">Date:</span>
                <span class="value">{{ formatDate(validatedTicket.eventDate) }}</span>
              </div>
              @if (validatedTicket.status === 'USED' && validatedTicket.usedAt) {
                <div class="detail-row">
                  <span class="label">Utilisé le:</span>
                  <span class="value">{{ formatDate(validatedTicket.usedAt) }}</span>
                </div>
              }
            </div>
            @if (validatedTicket.status === 'VALID') {
              <button class="btn-confirm-entry" (click)="confirmEntry()">
                <i class="fas fa-check"></i>
                <span>Confirmer l'entrée</span>
              </button>
            }
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .scan-page {
      max-width: 800px;
    }

    .page-header {
      margin-bottom: 2rem;
      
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

    .scan-container {
      background: var(--white);
      border-radius: var(--border-radius-lg);
      box-shadow: 0 4px 16px var(--shadow);
      padding: 2.5rem;
    }

    .scan-input-section {
      margin-bottom: 2rem;
    }

    .input-group {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      
      label {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-weight: 600;
        color: var(--text);
        font-size: 1rem;
        
        i {
          color: var(--accent);
        }
      }

      .input-wrapper {
        display: flex;
        gap: 1rem;
      }

      input {
        flex: 1;
        padding: 1rem 1.25rem;
        border: 2px solid var(--border);
        border-radius: var(--border-radius);
        font-size: 1.1rem;
        font-family: 'Courier New', monospace;
        transition: var(--transition);
        
        &:focus {
          outline: none;
          border-color: var(--accent);
          box-shadow: 0 0 0 3px rgba(135, 206, 235, 0.1);
        }
        
        &:disabled {
          background: var(--bg);
          opacity: 0.6;
        }
      }
    }

    .btn-scan {
      padding: 1rem 2rem;
      background: linear-gradient(135deg, var(--accent), var(--accent-dark));
      color: var(--white);
      border: none;
      border-radius: var(--border-radius);
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      cursor: pointer;
      transition: var(--transition);
      white-space: nowrap;
      
      &:hover:not(:disabled) {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(135, 206, 235, 0.4);
      }
      
      &:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }
    }

    .error-message {
      background: rgba(255, 71, 87, 0.1);
      border: 1px solid rgba(255, 71, 87, 0.3);
      border-radius: var(--border-radius);
      padding: 1rem 1.25rem;
      display: flex;
      align-items: center;
      gap: 0.75rem;
      color: var(--danger);
      margin-bottom: 1.5rem;
      
      i {
        font-size: 1.25rem;
      }
    }

    .ticket-result {
      border: 2px solid var(--border);
      border-radius: var(--border-radius-lg);
      padding: 2rem;
      
      &.valid {
        border-color: var(--success);
        background: rgba(46, 213, 115, 0.05);
      }
      
      &.used {
        border-color: var(--danger);
        background: rgba(255, 71, 87, 0.05);
      }
    }

    .result-header {
      display: flex;
      align-items: center;
      gap: 1rem;
      margin-bottom: 1.5rem;
      
      i {
        font-size: 3rem;
        
        .valid & {
          color: var(--success);
        }
        
        .used & {
          color: var(--danger);
        }
      }
      
      h3 {
        font-size: 1.75rem;
        font-weight: 600;
        color: var(--text);
        margin: 0;
      }
    }

    .result-details {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      margin-bottom: 1.5rem;
    }

    .detail-row {
      display: flex;
      gap: 1rem;
      
      .label {
        font-weight: 600;
        color: var(--text-light);
        min-width: 120px;
      }
      
      .value {
        color: var(--text);
        flex: 1;
      }
    }

    .btn-confirm-entry {
      width: 100%;
      padding: 1rem 2rem;
      background: linear-gradient(135deg, var(--success), #26c965);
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
      
      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 20px rgba(46, 213, 115, 0.4);
      }
    }

    @media (max-width: 768px) {
      .input-wrapper {
        flex-direction: column;
      }
      
      .btn-scan {
        width: 100%;
        justify-content: center;
      }
    }
  `]
})
export class TicketScanComponent implements OnInit {
  private readonly ticketService = inject(TicketService);
  readonly auth = inject(AuthService);

  qrCode = '';
  validating = false;
  error = '';
  validatedTicket: TicketResponse | null = null;

  ngOnInit(): void {
    if (!this.auth.isBoardMember()) {
      this.error = 'Accès réservé aux membres du bureau';
    }
  }

  validateTicket(): void {
    if (!this.qrCode.trim()) return;
    
    this.validating = true;
    this.error = '';
    this.validatedTicket = null;

    this.ticketService.validate(this.qrCode.trim()).subscribe({
      next: (ticket) => {
        this.validatedTicket = ticket;
        this.validating = false;
      },
      error: (e) => {
        this.validating = false;
        if (e.status === 404) {
          this.error = 'Ticket non trouvé ou code QR invalide';
        } else if (e.status === 400) {
          this.error = e.error?.message || 'Ticket invalide';
        } else if (e.status === 500) {
          this.error = 'L\'endpoint POST /api/tickets/validate n\'est pas encore implémenté dans le backend. Cette fonctionnalité sera disponible une fois l\'endpoint créé.';
          console.error('Détails erreur:', e.error);
        } else {
          this.error = e.error?.message || 'Erreur lors de la validation';
        }
      }
    });
  }

  confirmEntry(): void {
    if (!this.validatedTicket) return;
    // La validation marque déjà le ticket comme utilisé côté backend
    this.qrCode = '';
    this.validatedTicket = null;
    alert('Entrée confirmée avec succès !');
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
