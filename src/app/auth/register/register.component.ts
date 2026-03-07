// register.component.ts
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="register-container">
      <div class="register-card">
        <div class="register-header">
          <i class="fas fa-user-plus"></i>
          <h1>Inscription</h1>
          <p>Créez votre compte ESTudeNt Clubs</p>
        </div>

        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="register-form">
          <div class="form-row">
            <div class="form-group">
              <label>
                <i class="fas fa-user"></i>
                Prénom
              </label>
              <input
                formControlName="firstName"
                type="text"
                placeholder="Votre prénom"
              />
            </div>

            <div class="form-group">
              <label>
                <i class="fas fa-user"></i>
                Nom
              </label>
              <input
                formControlName="lastName"
                type="text"
                placeholder="Votre nom"
              />
            </div>
          </div>

          <div class="form-group">
            <label>
              <i class="fas fa-envelope"></i>
              Email
            </label>
            <input
              formControlName="email"
              type="email"
              placeholder="votre&#64;email.com"
            />
          </div>

          <div class="form-group">
            <label>
              <i class="fas fa-id-card"></i>
              Numéro étudiant
            </label>
            <input
              formControlName="studentId"
              type="text"
              placeholder="ESTN2025XXX"
            />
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
            />
          </div>

          @if (error) {
            <div class="error-message">
              <i class="fas fa-exclamation-circle"></i>
              <span>{{ error }}</span>
            </div>
          }

          <button
            type="submit"
            class="btn-register"
            [disabled]="form.invalid || loading"
          >
            @if (loading) {
              <i class="fas fa-spinner fa-spin"></i>
              <span>Inscription en cours...</span>
            } @else {
              <i class="fas fa-user-plus"></i>
              <span>S'inscrire</span>
            }
          </button>
        </form>

        <div class="register-footer">
          <p>Déjà un compte ?</p>
          <a routerLink="/auth/login" class="link-login">
            <i class="fas fa-sign-in-alt"></i>
            Se connecter
          </a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .register-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--bg);
      padding: 2rem;
    }

    .register-card {
      background: var(--white);
      border-radius: var(--border-radius-lg);
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
      padding: 3rem;
      width: 100%;
      max-width: 500px;
    }

    .register-header {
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

    .register-form {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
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
        }
      }

      input {
        padding: 0.875rem 1rem;
        border: 2px solid var(--border);
        border-radius: var(--border-radius);
        font-size: 1rem;
        transition: var(--transition);

        &:focus {
          outline: none;
          border-color: var(--accent);
          box-shadow: 0 0 0 3px rgba(135, 206, 235, 0.1);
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
    }

    .btn-register {
      padding: 1rem;
      background: linear-gradient(135deg, var(--accent), var(--accent-dark));
      color: var(--white);
      border: none;
      border-radius: var(--border-radius);
      font-weight: 600;
      font-size: 1rem;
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

    .register-footer {
      margin-top: 2rem;
      padding-top: 2rem;
      border-top: 1px solid var(--border);
      text-align: center;

      p {
        color: var(--text-light);
        font-size: 0.9rem;
        margin-bottom: 0.75rem;
      }

      .link-login {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        color: var(--accent);
        font-weight: 500;
        text-decoration: none;
        transition: var(--transition);

        &:hover {
          color: var(--accent-dark);
        }
      }
    }

    @media (max-width: 480px) {
      .form-row {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class RegisterComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  form = this.fb.nonNullable.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    studentId: ['', Validators.required],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  loading = false;
  error = '';

  onSubmit(): void {
    if (this.form.invalid) return;

    this.loading = true;
    this.error = '';

    this.auth.register(this.form.getRawValue()).subscribe({
      next: (response) => {
        console.log('✅ Inscription réussie', response);
        // ✅ Rediriger vers le dashboard général au lieu du dashboard étudiant
        this.router.navigate(['/dashboard/student']);
      },
      error: (e) => {
        this.loading = false;
        if (e.status === 400) {
          this.error = e.error?.message || 'Erreur lors de l\'inscription';
        } else if (e.status === 409) {
          this.error = 'Email ou numéro étudiant déjà utilisé';
        } else if (e.status === 0) {
          this.error = 'Impossible de joindre le serveur';
        } else {
          this.error = e.error?.message || 'Erreur lors de l\'inscription';
        }
      }
    });
  }
}
