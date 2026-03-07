import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ClubProposalService } from '../../core/services/club-proposal.service';

@Component({
  selector: 'app-propose-club',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="propose-club-page">
      <div class="page-header">
        <h1>Proposer un nouveau club</h1>
        <p class="subtitle">Créez une proposition pour un nouveau club étudiant</p>
      </div>

      <div class="form-container">
        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="proposal-form">
          <div class="form-group">
            <label>
              <i class="fas fa-users"></i>
              Nom du club *
            </label>
            <input 
              formControlName="name" 
              type="text" 
              placeholder="Ex: Club de Robotique"
              [class.error]="form.get('name')?.invalid && form.get('name')?.touched"
            />
            @if (form.get('name')?.invalid && form.get('name')?.touched) {
              <span class="field-error">Le nom du club est requis</span>
            }
          </div>

          <div class="form-group">
            <label>
              <i class="fas fa-align-left"></i>
              Description *
            </label>
            <textarea 
              formControlName="description" 
              rows="5"
              placeholder="Décrivez le club, ses activités, ses objectifs..."
              [class.error]="form.get('description')?.invalid && form.get('description')?.touched"
            ></textarea>
            @if (form.get('description')?.invalid && form.get('description')?.touched) {
              <span class="field-error">La description est requise</span>
            }
          </div>

          <div class="form-group">
            <label>
              <i class="fas fa-bullseye"></i>
              Objectifs (optionnel)
            </label>
            <textarea 
              formControlName="objectives" 
              rows="3"
              placeholder="Listez les objectifs principaux du club..."
            ></textarea>
          </div>

          @if (error) {
            <div class="error-message">
              <i class="fas fa-exclamation-circle"></i>
              <span>{{ error }}</span>
            </div>
          }

          <div class="form-actions">
            <button 
              type="button" 
              class="btn-cancel"
              (click)="router.navigate(['/clubs'])"
            >
              Annuler
            </button>
            <button 
              type="submit" 
              class="btn-submit"
              [disabled]="form.invalid || loading"
              [class.loading]="loading"
            >
              @if (loading) {
                <i class="fas fa-spinner fa-spin"></i>
                <span>Envoi en cours...</span>
              } @else {
                <i class="fas fa-paper-plane"></i>
                <span>Envoyer la proposition</span>
              }
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .propose-club-page {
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

    .form-container {
      background: var(--white);
      border-radius: var(--border-radius-lg);
      box-shadow: 0 4px 16px var(--shadow);
      padding: 2.5rem;
    }

    .proposal-form {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      
      label {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-weight: 600;
        color: var(--text);
        font-size: 0.95rem;
        
        i {
          color: var(--accent);
          font-size: 0.9rem;
        }
      }
      
      input, textarea {
        padding: 0.875rem 1rem;
        border: 2px solid var(--border);
        border-radius: var(--border-radius);
        font-size: 1rem;
        transition: var(--transition);
        font-family: inherit;
        
        &:focus {
          outline: none;
          border-color: var(--accent);
          box-shadow: 0 0 0 3px rgba(135, 206, 235, 0.1);
        }
        
        &.error {
          border-color: var(--danger);
        }
        
        &::placeholder {
          color: var(--text-light);
        }
      }
      
      textarea {
        resize: vertical;
        min-height: 100px;
      }
      
      .field-error {
        color: var(--danger);
        font-size: 0.85rem;
        margin-top: -0.25rem;
      }
    }

    .error-message {
      background: rgba(255, 71, 87, 0.1);
      border: 1px solid rgba(255, 71, 87, 0.3);
      border-radius: var(--border-radius);
      padding: 0.875rem 1rem;
      display: flex;
      align-items: center;
      gap: 0.75rem;
      color: var(--danger);
      font-size: 0.9rem;
      
      i {
        font-size: 1rem;
      }
    }

    .form-actions {
      display: flex;
      gap: 1rem;
      justify-content: flex-end;
      margin-top: 1rem;
    }

    .btn-cancel,
    .btn-submit {
      padding: 0.875rem 1.5rem;
      border-radius: var(--border-radius);
      font-weight: 600;
      font-size: 1rem;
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
      color: var(--text-light);
      border: 2px solid var(--border);
      
      &:hover {
        border-color: var(--text-light);
        color: var(--text);
      }
    }

    .btn-submit {
      background: linear-gradient(135deg, var(--accent), var(--accent-dark));
      color: var(--white);
      
      &:hover:not(:disabled) {
        transform: translateY(-2px);
        box-shadow: 0 6px 20px rgba(135, 206, 235, 0.4);
      }
      
      &:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }
      
      &.loading {
        opacity: 0.8;
      }
    }

    @media (max-width: 768px) {
      .form-container {
        padding: 1.5rem;
      }
      
      .form-actions {
        flex-direction: column-reverse;
        
        button {
          width: 100%;
          justify-content: center;
        }
      }
    }
  `]
})
export class ProposeClubComponent {
  private readonly proposalService = inject(ClubProposalService);
  readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    description: ['', [Validators.required, Validators.minLength(20)]],
    objectives: ['']
  });

  loading = false;
  error = '';

  onSubmit(): void {
    if (this.form.invalid) return;
    
    this.loading = true;
    this.error = '';
    
    const proposal = {
      name: this.form.value.name!,
      description: this.form.value.description!,
      objectives: this.form.value.objectives || undefined
    };

    this.proposalService.propose(proposal).subscribe({
      next: () => {
        this.router.navigate(['/clubs'], { 
          queryParams: { message: 'Votre proposition a été envoyée avec succès. Vous serez notifié une fois qu\'elle sera examinée.' }
        });
      },
      error: (e) => {
        this.loading = false;
        if (e.status === 401 || e.status === 403) {
          this.error = 'Vous devez être connecté pour proposer un club';
        } else if (e.status === 0) {
          this.error = 'Impossible de contacter le serveur. Vérifiez que le backend est démarré.';
        } else if (e.status === 404 || e.status === 500) {
          this.error = 'L\'endpoint /api/club-proposals n\'est pas encore implémenté dans le backend. Cette fonctionnalité sera disponible une fois l\'endpoint créé.';
          console.error('Détails erreur:', e.error);
        } else {
          this.error = e.error?.message || 'Erreur lors de l\'envoi de la proposition';
        }
      }
    });
  }
}
