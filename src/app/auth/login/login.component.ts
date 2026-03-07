import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="login-container">
      <div class="login-card">
        <div class="login-header">
          <i class="fas fa-graduation-cap"></i>
          <h1>Connexion</h1>
          <p>Connectez-vous à votre compte ESTudeNt Clubs</p>
        </div>

        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="login-form">
          <div class="form-group">
            <label>
              <i class="fas fa-envelope"></i>
              Email
            </label>
            <input
              formControlName="email"
              type="email"
              placeholder="votre&#64;email.com"
              [class.error]="form.get('email')?.invalid && form.get('email')?.touched"
            />
            @if (form.get('email')?.invalid && form.get('email')?.touched) {
              <span class="field-error">Email invalide</span>
            }
          </div>

          <div class="form-group">
            <label>
              <i class="fas fa-lock"></i>
              Mot de passe
            </label>
            <input
              formControlName="password"
              type="password"
              placeholder="••••••••"
              [class.error]="form.get('password')?.invalid && form.get('password')?.touched"
            />
            @if (form.get('password')?.invalid && form.get('password')?.touched) {
              <span class="field-error">Mot de passe requis</span>
            }
          </div>

          @if (error) {
            <div class="error-message">
              <i class="fas fa-exclamation-circle"></i>
              <span>{{ error }}</span>
            </div>
          }

          <button
            type="submit"
            class="btn-login"
            [disabled]="form.invalid || loading"
            [class.loading]="loading"
          >
            @if (loading) {
              <i class="fas fa-spinner fa-spin"></i>
              <span>Connexion...</span>
            } @else {
              <i class="fas fa-sign-in-alt"></i>
              <span>Se connecter</span>
            }
          </button>
        </form>

        <div class="login-footer">
          <p>Pas encore de compte ?</p>
          <a routerLink="/auth/register" class="link-register">
            <i class="fas fa-user-plus"></i>
            Créer un compte
          </a>
        </div>

        <!-- SECTION COMPTES DE TEST COMPLÈTE -->
        <div class="test-accounts">
          <div class="test-accounts-header">
            <i class="fas fa-flask"></i>
            <strong>Comptes de test disponibles</strong>
          </div>

          <div class="test-accounts-grid">
            <!-- Admin -->
            <div class="test-account-card" (click)="fillCredentials('admin&#64;estn.ac.ma', 'admin123')">
              <div class="test-account-role admin">
                <i class="fas fa-cogs"></i>
                <span>Administrateur</span>
              </div>
              <div class="test-account-details">
                <div><i class="fas fa-envelope"></i> admin&#64;estn.ac.ma</div>
                <div><i class="fas fa-lock"></i> admin123</div>
              </div>
            </div>

            <!-- Président -->
            <div class="test-account-card" (click)="fillCredentials('president&#64;estn.ac.ma', 'president123')">
              <div class="test-account-role president">
                <i class="fas fa-crown"></i>
                <span>Président</span>
              </div>
              <div class="test-account-details">
                <div><i class="fas fa-envelope"></i> president&#64;estn.ac.ma</div>
                <div><i class="fas fa-lock"></i> president123</div>
              </div>
            </div>

            <!-- Responsable RH -->
            <div class="test-account-card" (click)="fillCredentials('rh&#64;estn.ac.ma', 'rh123')">
              <div class="test-account-role rh">
                <i class="fas fa-user-friends"></i>
                <span>Responsable RH</span>
              </div>
              <div class="test-account-details">
                <div><i class="fas fa-envelope"></i> rh&#64;estn.ac.ma</div>
                <div><i class="fas fa-lock"></i> rh123</div>
              </div>
            </div>

            <!-- Responsable Finances -->
            <div class="test-account-card" (click)="fillCredentials('finance&#64;estn.ac.ma', 'finance123')">
              <div class="test-account-role finance">
                <i class="fas fa-money-bill-wave"></i>
                <span>Responsable Finances</span>
              </div>
              <div class="test-account-details">
                <div><i class="fas fa-envelope"></i> finance&#64;estn.ac.ma</div>
                <div><i class="fas fa-lock"></i> finance123</div>
              </div>
            </div>

            <!-- Responsable Médias -->
            <div class="test-account-card" (click)="fillCredentials('media&#64;estn.ac.ma', 'media123')">
              <div class="test-account-role media">
                <i class="fas fa-photo-video"></i>
                <span>Responsable Médias</span>
              </div>
              <div class="test-account-details">
                <div><i class="fas fa-envelope"></i> media&#64;estn.ac.ma</div>
                <div><i class="fas fa-lock"></i> media123</div>
              </div>
            </div>

            <!-- Étudiant -->
            <div class="test-account-card" (click)="fillCredentials('etudiant&#64;estn.ac.ma', 'etudiant123')">
              <div class="test-account-role student">
                <i class="fas fa-user-graduate"></i>
                <span>Étudiant</span>
              </div>
              <div class="test-account-details">
                <div><i class="fas fa-envelope"></i> etudiant&#64;estn.ac.ma</div>
                <div><i class="fas fa-lock"></i> etudiant123</div>
              </div>
            </div>
          </div>

          <div class="test-accounts-note">
            <i class="fas fa-info-circle"></i>
            <span>Cliquez sur un compte pour remplir automatiquement les champs</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--bg);
      padding: 2rem;
    }

    .login-card {
      background: var(--white);
      border-radius: var(--border-radius-lg);
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
      padding: 3rem;
      width: 100%;
      max-width: 800px;
      transition: var(--transition);
    }

    .login-header {
      text-align: center;
      margin-bottom: 2.5rem;

      i {
        font-size: 3rem;
        color: var(--accent);
        margin-bottom: 1rem;
      }

      h1 {
        font-size: 2rem;
        font-weight: 700;
        color: var(--text);
        margin-bottom: 0.5rem;
      }

      p {
        color: var(--text-light);
        font-size: 0.95rem;
      }
    }

    .login-form {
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
        font-weight: 500;
        color: var(--text);
        font-size: 0.9rem;

        i {
          color: var(--accent);
          font-size: 0.9rem;
        }
      }

      input {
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

    .btn-login {
      padding: 1rem 1.5rem;
      background: linear-gradient(135deg, var(--accent), var(--accent-dark));
      color: var(--white);
      border-radius: var(--border-radius);
      font-weight: 600;
      font-size: 1rem;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.75rem;
      transition: var(--transition);
      cursor: pointer;
      border: none;
      margin-top: 0.5rem;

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

      i {
        font-size: 1rem;
      }
    }

    .login-footer {
      margin-top: 2rem;
      padding-top: 2rem;
      border-top: 1px solid var(--border);
      text-align: center;

      p {
        color: var(--text-light);
        font-size: 0.9rem;
        margin-bottom: 0.75rem;
      }

      .link-register {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        color: var(--accent);
        font-weight: 500;
        text-decoration: none;
        transition: var(--transition);

        &:hover {
          color: var(--accent-dark);
          transform: translateX(2px);
        }
      }
    }

    /* ===== STYLES POUR LES COMPTES DE TEST ===== */
    .test-accounts {
      margin-top: 2.5rem;
      padding-top: 2rem;
      border-top: 1px solid var(--border);
    }

    .test-accounts-header {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      color: var(--text);
      font-size: 1rem;
      margin-bottom: 1.25rem;

      i {
        color: var(--accent);
        font-size: 1.1rem;
      }
    }

    .test-accounts-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 1rem;
      margin-bottom: 1rem;
    }

    .test-account-card {
      background: var(--bg-light);
      border: 1px solid var(--border);
      border-radius: var(--border-radius);
      padding: 1rem;
      cursor: pointer;
      transition: var(--transition);

      &:hover {
        transform: translateY(-3px);
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
        border-color: var(--accent);
      }
    }

    .test-account-role {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 0.75rem;
      padding-bottom: 0.5rem;
      border-bottom: 1px solid var(--border);

      i {
        font-size: 1rem;
        width: 20px;
        text-align: center;
      }

      span {
        font-weight: 600;
        font-size: 0.9rem;
      }

      &.admin {
        color: #ff6b6b;
        i { color: #ff6b6b; }
      }

      &.president {
        color: #ffa502;
        i { color: #ffa502; }
      }

      &.rh {
        color: #2ecc71;
        i { color: #2ecc71; }
      }

      &.finance {
        color: #3498db;
        i { color: #3498db; }
      }

      &.media {
        color: #9b59b6;
        i { color: #9b59b6; }
      }

      &.logistics {
        color: #e67e22;
        i { color: #e67e22; }
      }

      &.secretary {
        color: #95a5a6;
        i { color: #95a5a6; }
      }

      &.treasurer {
        color: #f1c40f;
        i { color: #f1c40f; }
      }

      &.student {
        color: #1abc9c;
        i { color: #1abc9c; }
      }
    }

    .test-account-details {
      font-size: 0.8rem;
      color: var(--text-light);

      div {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        margin-bottom: 0.25rem;

        i {
          width: 16px;
          font-size: 0.75rem;
          color: var(--text-light);
        }
      }
    }

    .test-accounts-note {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.75rem;
      background: rgba(135, 206, 235, 0.05);
      border-radius: var(--border-radius);
      color: var(--text-light);
      font-size: 0.85rem;

      i {
        color: var(--accent);
      }
    }

    @media (max-width: 768px) {
      .login-card {
        padding: 2rem 1.5rem;
      }

      .test-accounts-grid {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 480px) {
      .login-container {
        padding: 1rem;
      }

      .login-card {
        padding: 1.5rem;
      }
    }
  `]
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  // SUPPRIMÉ: private readonly router = inject(Router); - non utilisé

  form = this.fb.nonNullable.group({
    email: ['admin@estn.ac.ma', [Validators.required, Validators.email]],
    password: ['admin123', Validators.required]
  });

  loading = false;
  error = '';

  onSubmit(): void {
    if (this.form.invalid) return;

    this.loading = true;
    this.error = '';

    this.auth.login(this.form.getRawValue()).pipe(
      finalize(() => { this.loading = false; })
    ).subscribe({
      next: () => {
        // La redirection est maintenant gérée par AuthService.redirectToDashboard()
        console.log('✅ Connexion réussie');
      },
      error: (e) => {
        console.error('❌ Erreur de connexion:', e);

        if (e.status === 401 || e.status === 403) {
          this.error = 'Email ou mot de passe incorrect';
        } else if (e.status === 0) {
          this.error = 'Impossible de joindre le serveur. Vérifiez que le backend est démarré sur http://localhost:8080';
        } else if (e.status === 500) {
          this.error = 'Erreur serveur. Vérifiez que la base de données est bien initialisée.';
        } else {
          this.error = e.error?.message || e.message || 'Erreur de connexion';
        }
      }
    });
  }

  // Méthode pour remplir automatiquement les identifiants
  fillCredentials(email: string, password: string): void {
    // Convertir les entités HTML &#64; en @ pour l'API
    const cleanEmail = email.replace(/&#64;/g, '@');

    this.form.patchValue({
      email: cleanEmail,
      password: password
    });

    // Optionnel: soumettre automatiquement après un court délai
    // setTimeout(() => this.onSubmit(), 100);
  }
}
