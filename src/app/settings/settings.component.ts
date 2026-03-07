import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService, StudentResponse } from '../core/services/auth.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="settings-page">
      <div class="page-header">
        <h1>Paramètres</h1>
        <p class="subtitle">Gérez vos préférences et paramètres</p>
      </div>

      <!-- Loading state -->
      <div *ngIf="loading" class="loading">
        <i class="fas fa-spinner fa-spin"></i>
        <p>Chargement de vos informations...</p>
      </div>

      <!-- Error state -->
      <div *ngIf="error" class="error-message">
        <i class="fas fa-exclamation-circle"></i>
        <p>{{ error }}</p>
        <button class="btn-retry" (click)="loadUserData()">
          <i class="fas fa-redo"></i> Réessayer
        </button>
      </div>

      <!-- Settings content -->
      <div *ngIf="!loading && !error" class="settings-sections">
        <!-- Section profil -->
        <div class="settings-section">
          <h2><i class="fas fa-user"></i> Profil</h2>
          <div class="profile-info">
            <div class="avatar-large">
              {{ getInitials() }}
            </div>
            <div class="info-details">
              <div class="info-item">
                <span class="info-label">Nom complet</span>
                <span class="info-value">{{ user.firstName }} {{ user.lastName }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Email</span>
                <span class="info-value">{{ user.email }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">ID Étudiant</span>
                <span class="info-value">{{ user.studentId || 'Non défini' }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Section notifications -->
        <div class="settings-section">
          <h2><i class="fas fa-bell"></i> Notifications</h2>
          <div class="settings-form">
            <label class="checkbox">
              <input type="checkbox" [(ngModel)]="settings.notifications">
              Recevoir les notifications par email
            </label>
            <label class="checkbox">
              <input type="checkbox" [(ngModel)]="settings.eventReminders">
              Recevoir des rappels pour les événements
            </label>
          </div>
        </div>

        <!-- Section sécurité -->
        <div class="settings-section">
          <h2><i class="fas fa-shield-alt"></i> Sécurité</h2>
          <button class="btn-secondary" (click)="changePassword()">
            <i class="fas fa-key"></i>
            Changer le mot de passe
          </button>
        </div>

        <!-- Section apparence -->
        <div class="settings-section">
          <h2><i class="fas fa-palette"></i> Apparence</h2>
          <div class="theme-selector">
            <button
              class="theme-btn"
              [class.active]="settings.theme === 'light'"
              (click)="setTheme('light')">
              <i class="fas fa-sun"></i>
              <span>Clair</span>
            </button>
            <button
              class="theme-btn"
              [class.active]="settings.theme === 'dark'"
              (click)="setTheme('dark')">
              <i class="fas fa-moon"></i>
              <span>Sombre</span>
            </button>
          </div>
        </div>

        <!-- Bouton sauvegarder -->
        <div class="save-section">
          <button class="btn-primary" (click)="saveSettings()" [disabled]="saving">
            <i *ngIf="!saving" class="fas fa-save"></i>
            <i *ngIf="saving" class="fas fa-spinner fa-spin"></i>
            {{ saving ? 'Sauvegarde...' : 'Sauvegarder les modifications' }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .settings-page {
      max-width: 1000px;
      margin: 0 auto;
      padding: 2rem;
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

    .loading, .error-message {
      text-align: center;
      padding: 4rem 2rem;
      color: var(--text-light);
    }

    .loading i, .error-message i {
      font-size: 3rem;
      margin-bottom: 1rem;
      color: var(--accent);
    }

    .error-message {
      background: rgba(255, 71, 87, 0.1);
      border-radius: var(--border-radius-lg);
      color: var(--danger);

      i {
        color: var(--danger);
      }
    }

    .btn-retry {
      padding: 0.75rem 1.5rem;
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

      &:hover {
        background: var(--danger);
        color: var(--white);
      }
    }

    .settings-sections {
      display: flex;
      flex-direction: column;
      gap: 2rem;
    }

    .settings-section {
      background: var(--white);
      border-radius: var(--border-radius-lg);
      box-shadow: 0 4px 16px var(--shadow);
      padding: 2rem;

      h2 {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        font-size: 1.5rem;
        color: var(--text);
        margin-bottom: 1.5rem;

        i {
          color: var(--accent);
        }
      }
    }

    .profile-info {
      display: flex;
      gap: 2rem;
      align-items: flex-start;
    }

    .avatar-large {
      width: 100px;
      height: 100px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--accent), var(--accent-dark));
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--white);
      font-size: 2.5rem;
      font-weight: 600;
      flex-shrink: 0;
    }

    .info-details {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .info-item {
      display: flex;
      align-items: center;
      padding: 0.75rem 1rem;
      background: var(--bg);
      border-radius: var(--border-radius);
    }

    .info-label {
      width: 120px;
      font-weight: 600;
      color: var(--text-light);
    }

    .info-value {
      flex: 1;
      color: var(--text);
    }

    .settings-form {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .checkbox {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.5rem;
      cursor: pointer;
      border-radius: var(--border-radius);
      transition: var(--transition);

      &:hover {
        background: rgba(135, 206, 235, 0.1);
      }

      input {
        width: 18px;
        height: 18px;
        cursor: pointer;
      }
    }

    .btn-secondary {
      padding: 0.75rem 1.5rem;
      background: transparent;
      border: 2px solid var(--border);
      border-radius: var(--border-radius);
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      cursor: pointer;
      transition: var(--transition);

      &:hover {
        border-color: var(--accent);
        color: var(--accent);
      }
    }

    .btn-primary {
      padding: 0.75rem 1.5rem;
      background: linear-gradient(135deg, var(--accent), var(--accent-dark));
      color: var(--white);
      border: none;
      border-radius: var(--border-radius);
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      cursor: pointer;
      transition: var(--transition);

      &:hover:not(:disabled) {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(135, 206, 235, 0.4);
      }

      &:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }
    }

    .theme-selector {
      display: flex;
      gap: 1rem;
      max-width: 400px;
    }

    .theme-btn {
      flex: 1;
      padding: 1.5rem;
      background: var(--white);
      border: 2px solid var(--border);
      border-radius: var(--border-radius-lg);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
      cursor: pointer;
      transition: var(--transition);

      i {
        font-size: 2rem;
        color: var(--text-light);
      }

      span {
        font-weight: 600;
        color: var(--text);
      }

      &:hover {
        border-color: var(--accent);
        background: rgba(135, 206, 235, 0.1);
      }

      &.active {
        border-color: var(--accent);
        background: rgba(135, 206, 235, 0.15);

        i, span {
          color: var(--accent);
        }
      }
    }

    .save-section {
      display: flex;
      justify-content: flex-end;
      margin-top: 1rem;
    }

    @media (max-width: 768px) {
      .settings-page {
        padding: 1rem;
      }

      .profile-info {
        flex-direction: column;
        align-items: center;
        text-align: center;
      }

      .info-item {
        flex-direction: column;
        text-align: center;
        gap: 0.5rem;
      }

      .info-label {
        width: auto;
      }

      .theme-selector {
        flex-direction: column;
        max-width: 100%;
      }
    }
  `]
})
export class SettingsComponent implements OnInit {
  private readonly authService = inject(AuthService);

  user: StudentResponse = {
    id: 0,
    email: '',
    firstName: '',
    lastName: '',
    studentId: '',
    roles: []
  };

  settings = {
    notifications: true,
    eventReminders: true,
    theme: 'light' as 'light' | 'dark'
  };

  loading = true;
  error = '';
  saving = false;

  ngOnInit(): void {
    this.loadUserData();
    this.loadSavedSettings();
  }

  loadUserData(): void {
    this.loading = true;
    this.error = '';

    const currentUser = this.authService.getCurrentUserData();
    if (currentUser) {
      this.user = currentUser;
      this.loading = false;
      console.log('✅ Données utilisateur chargées:', this.user);
    } else {
      // Si pas dans le localStorage, essayer de récupérer depuis l'API
      this.authService.getCurrentUser().subscribe({
        next: (user) => {
          this.user = user;
          this.loading = false;
          console.log('✅ Données utilisateur chargées depuis API:', this.user);
        },
        error: (err) => {
          console.error('❌ Erreur chargement utilisateur:', err);
          this.error = 'Impossible de charger vos informations';
          this.loading = false;
        }
      });
    }
  }

  loadSavedSettings(): void {
    // Charger les paramètres sauvegardés dans localStorage
    const savedSettings = localStorage.getItem('userSettings');
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        this.settings = { ...this.settings, ...parsed };
        this.setTheme(this.settings.theme);
      } catch (e) {
        console.error('Erreur parsing settings:', e);
      }
    }
  }

  getInitials(): string {
    if (!this.user.firstName && !this.user.lastName) return '?';
    const first = this.user.firstName?.charAt(0) || '';
    const last = this.user.lastName?.charAt(0) || '';
    return (first + last).toUpperCase();
  }

  changePassword(): void {
    // Rediriger vers la page de changement de mot de passe
    // ou ouvrir un modal
    alert('Fonctionnalité de changement de mot de passe à implémenter');
  }

  setTheme(theme: 'light' | 'dark'): void {
    this.settings.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
  }

  saveSettings(): void {
    this.saving = true;

    // Sauvegarder dans localStorage
    localStorage.setItem('userSettings', JSON.stringify(this.settings));

    // Simuler un délai (à remplacer par un vrai appel API)
    setTimeout(() => {
      this.saving = false;
      // Afficher une notification de succès
      alert('Paramètres sauvegardés avec succès !');
    }, 1000);

    // TODO: Appel API pour sauvegarder les préférences
    // this.userService.updateSettings(this.settings).subscribe({
    //   next: () => {
    //     this.saving = false;
    //     // Afficher notification succès
    //   },
    //   error: (err) => {
    //     this.saving = false;
    //     // Afficher erreur
    //   }
    // });
  }
}
