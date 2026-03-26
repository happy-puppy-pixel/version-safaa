import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClubProposalService, ClubProposalResponse } from '../../core/services/club-proposal.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-club-proposals',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="proposals-page">
      <div class="page-header">
        <h1>Propositions de clubs</h1>
        <p class="subtitle">Validez ou rejetez les propositions de nouveaux clubs</p>
      </div>

      @if (loading) {
        <div class="loading">
          <i class="fas fa-spinner fa-spin"></i>
          <p>Chargement des propositions...</p>
        </div>
      }

      @if (error) {
        <div class="error-message">
          <i class="fas fa-exclamation-circle"></i>
          <p>{{ error }}</p>
          <button type="button" class="btn-retry" (click)="loadProposals()">
            <i class="fas fa-redo"></i> Réessayer
          </button>
        </div>
      }

      @if (!loading && !error) {
        <div class="proposals-list">
          @for (proposal of proposals; track proposal.id) {
            <div class="proposal-card" [class.pending]="proposal.status === 'PENDING'" 
                 [class.approved]="proposal.status === 'APPROVED'" 
                 [class.rejected]="proposal.status === 'REJECTED'">
              <div class="proposal-header">
                <h3>{{ proposal.name }}</h3>
                <span class="status-badge" [class]="'status-' + proposal.status.toLowerCase()">
                  {{ getStatusLabel(proposal.status) }}
                </span>
              </div>
              
              <div class="proposal-content">
                <p class="description">{{ proposal.description }}</p>
                @if (proposal.objectives) {
                  <div class="objectives">
                    <strong>Objectifs:</strong>
                    <p>{{ proposal.objectives }}</p>
                  </div>
                }
                
                <div class="proposal-meta">
                  <div class="meta-item">
                    <i class="fas fa-user"></i>
                    <span><strong>Proposé par:</strong> {{ proposal.proposerName }}</span>
                  </div>
                  <div class="meta-item">
                    <i class="fas fa-envelope"></i>
                    <span>{{ proposal.proposerEmail }}</span>
                  </div>
                  <div class="meta-item">
                    <i class="fas fa-calendar"></i>
                    <span><strong>Date:</strong> {{ formatDate(proposal.createdAt) }}</span>
                  </div>
                </div>
              </div>

              @if (proposal.status === 'PENDING') {
                <div class="proposal-actions">
                  <button class="btn-approve" (click)="approve(proposal.id)" [disabled]="processing">
                    <i class="fas fa-check"></i>
                    <span>Approuver</span>
                  </button>
                  <button class="btn-reject" (click)="showRejectDialog(proposal)" [disabled]="processing">
                    <i class="fas fa-times"></i>
                    <span>Rejeter</span>
                  </button>
                </div>
              }
            </div>
          }

          @if (proposals.length === 0) {
            <div class="empty-state">
              <i class="fas fa-inbox"></i>
              <p>Aucune proposition en attente</p>
            </div>
          }
        </div>
      }

      <!-- Dialog de rejet -->
      @if (showRejectModal) {
        <div class="modal-overlay" (click)="closeRejectDialog()">
          <div class="modal-content" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <h3>Rejeter la proposition</h3>
              <button class="btn-close" (click)="closeRejectDialog()">
                <i class="fas fa-times"></i>
              </button>
            </div>
            <div class="modal-body">
              <p>Voulez-vous rejeter la proposition "<strong>{{ selectedProposal?.name }}</strong>" ?</p>
              <div class="form-group">
                <label>Raison du rejet (optionnel)</label>
                <textarea [(ngModel)]="rejectReason" rows="3" placeholder="Expliquez pourquoi cette proposition est rejetée..."></textarea>
              </div>
            </div>
            <div class="modal-footer">
              <button class="btn-cancel" (click)="closeRejectDialog()">Annuler</button>
              <button class="btn-confirm-reject" (click)="reject()" [disabled]="processing">
                @if (processing) {
                  <i class="fas fa-spinner fa-spin"></i>
                } @else {
                  <i class="fas fa-times"></i>
                }
                <span>Rejeter</span>
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .proposals-page {
      max-width: 1200px;
      padding: 2rem 3rem;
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
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1rem;
      
      i {
        color: var(--danger);
      }
      
      .btn-retry {
        padding: 0.75rem 1.25rem;
        background: var(--white);
        border: 2px solid var(--danger);
        color: var(--danger);
        border-radius: var(--border-radius);
        font-weight: 500;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        transition: var(--transition);
      }
      .btn-retry:hover {
        background: var(--danger);
        color: var(--white);
      }
    }

    .proposals-list {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .proposal-card {
      background: var(--white);
      border-radius: var(--border-radius-lg);
      box-shadow: 0 4px 16px var(--shadow);
      padding: 2rem;
      transition: var(--transition);
      
      &:hover {
        box-shadow: 0 8px 24px var(--shadow-hover);
      }

      &.pending {
        border-left: 4px solid var(--warning);
      }

      &.approved {
        border-left: 4px solid var(--success);
      }

      &.rejected {
        border-left: 4px solid var(--danger);
      }
    }

    .proposal-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1.5rem;
      gap: 1rem;
      
      h3 {
        font-size: 1.5rem;
        font-weight: 600;
        color: var(--text);
        margin: 0;
        flex: 1;
      }
    }

    .status-badge {
      padding: 0.4rem 0.75rem;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      white-space: nowrap;
      
      &.status-pending {
        background: rgba(255, 165, 2, 0.1);
        color: var(--warning);
      }
      
      &.status-approved {
        background: rgba(46, 213, 115, 0.1);
        color: var(--success);
      }
      
      &.status-rejected {
        background: rgba(255, 71, 87, 0.1);
        color: var(--danger);
      }
    }

    .proposal-content {
      margin-bottom: 1.5rem;
      
      .description {
        color: var(--text);
        line-height: 1.6;
        margin-bottom: 1rem;
      }

      .objectives {
        margin-top: 1rem;
        padding: 1rem;
        background: rgba(135, 206, 235, 0.05);
        border-radius: var(--border-radius);
        
        strong {
          color: var(--text);
          display: block;
          margin-bottom: 0.5rem;
        }
        
        p {
          color: var(--text-light);
          margin: 0;
          white-space: pre-wrap;
        }
      }

      .proposal-meta {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        margin-top: 1.5rem;
        padding-top: 1.5rem;
        border-top: 1px solid var(--border);
      }

      .meta-item {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        color: var(--text-light);
        font-size: 0.9rem;
        
        i {
          color: var(--accent);
          width: 20px;
        }
        
        strong {
          color: var(--text);
        }
      }
    }

    .proposal-actions {
      display: flex;
      gap: 1rem;
      padding-top: 1.5rem;
      border-top: 1px solid var(--border);
    }

    .btn-approve,
    .btn-reject {
      flex: 1;
      padding: 0.875rem 1.5rem;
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

    .btn-approve {
      background: linear-gradient(135deg, var(--success), #26c965);
      color: var(--white);
      
      &:hover:not(:disabled) {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(46, 213, 115, 0.4);
      }
    }

    .btn-reject {
      background: transparent;
      border: 2px solid var(--danger);
      color: var(--danger);
      
      &:hover:not(:disabled) {
        background: var(--danger);
        color: var(--white);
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
      max-height: 90vh;
      overflow-y: auto;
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
      
      p {
        color: var(--text);
        margin-bottom: 1.5rem;
      }

      .form-group {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        
        label {
          font-weight: 600;
          color: var(--text);
        }
        
        textarea {
          padding: 0.875rem;
          border: 2px solid var(--border);
          border-radius: var(--border-radius);
          font-family: inherit;
          resize: vertical;
          min-height: 100px;
          
          &:focus {
            outline: none;
            border-color: var(--accent);
          }
        }
      }
    }

    .modal-footer {
      display: flex;
      gap: 1rem;
      padding: 1.5rem 2rem;
      border-top: 1px solid var(--border);
      justify-content: flex-end;
    }

    .btn-cancel,
    .btn-confirm-reject {
      padding: 0.75rem 1.5rem;
      border-radius: var(--border-radius);
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      transition: var(--transition);
      cursor: pointer;
      border: none;
      font-family: inherit;
    }

    .btn-cancel {
      background: transparent;
      border: 2px solid var(--border);
      color: var(--text-light);
      
      &:hover {
        border-color: var(--text-light);
        color: var(--text);
      }
    }

    .btn-confirm-reject {
      background: var(--danger);
      color: var(--white);
      
      &:hover:not(:disabled) {
        background: #ee3d4f;
        transform: translateY(-2px);
      }
      
      &:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }
    }

    @media (max-width: 768px) {
      .proposal-actions {
        flex-direction: column;
      }
      
      .modal-overlay {
        padding: 1rem;
      }
    }
  `]
})
export class ClubProposalsComponent implements OnInit {
  private readonly proposalService = inject(ClubProposalService);
  readonly auth = inject(AuthService);

  proposals: ClubProposalResponse[] = [];
  loading = true;
  error = '';
  processing = false;
  showRejectModal = false;
  selectedProposal: ClubProposalResponse | null = null;
  rejectReason = '';

  ngOnInit(): void {
    if (!this.auth.isAdmin()) {
      this.error = 'Accès réservé aux administrateurs';
      this.loading = false;
      return;
    }
    this.loadProposals();
  }

  loadProposals(): void {
    this.loading = true;
    this.error = '';
    
    this.proposalService.getAll().subscribe({
      next: (data) => {
        this.proposals = data || [];
        this.loading = false;
      },
      error: (e) => {
        console.error('Error loading proposals:', e);
        this.proposals = [];
        this.loading = false;
        if (e.status === 0) {
          this.error = 'Impossible de charger les propositions. Vérifiez que le backend est démarré.';
        } else if (e.status === 401 || e.status === 403) {
          this.error = 'Vous devez être administrateur pour voir les propositions';
        } else if (e.status === 404 || e.status === 500) {
          this.error = 'L\'endpoint /api/club-proposals n\'est pas encore implémenté dans le backend. Cette fonctionnalité sera disponible une fois l\'endpoint créé.';
          console.error('Détails erreur:', e.error);
        } else {
          this.error = `Erreur lors du chargement (code: ${e.status || 'UNKNOWN'})`;
        }
      }
    });
  }

  approve(id: number): void {
    this.processing = true;
    this.proposalService.approve(id).subscribe({
      next: () => {
        this.loadProposals();
        this.processing = false;
      },
      error: (e) => {
        this.processing = false;
        alert('Erreur lors de l\'approbation: ' + (e.error?.message || 'Erreur inconnue'));
      }
    });
  }

  showRejectDialog(proposal: ClubProposalResponse): void {
    this.selectedProposal = proposal;
    this.rejectReason = '';
    this.showRejectModal = true;
  }

  closeRejectDialog(): void {
    this.showRejectModal = false;
    this.selectedProposal = null;
    this.rejectReason = '';
  }

  reject(): void {
    if (!this.selectedProposal) return;
    
    this.processing = true;
    this.proposalService.reject(this.selectedProposal.id, this.rejectReason || undefined).subscribe({
      next: () => {
        this.closeRejectDialog();
        this.loadProposals();
        this.processing = false;
      },
      error: (e) => {
        this.processing = false;
        alert('Erreur lors du rejet: ' + (e.error?.message || 'Erreur inconnue'));
      }
    });
  }

  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      'PENDING': 'En attente',
      'APPROVED': 'Approuvée',
      'REJECTED': 'Rejetée'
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
