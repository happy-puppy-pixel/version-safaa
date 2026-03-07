import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ClubService, ClubResponse } from '../../core/services/club.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-role-management',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="role-management-page">
      <div class="page-header">
        <h1>Gestion des Rôles</h1>
        <p class="subtitle">Sélectionnez un club pour gérer les rôles de ses membres</p>
        <a routerLink="/dashboard" class="back-link">
          <i class="fas fa-arrow-left"></i> Retour au tableau de bord
        </a>
      </div>

      @if (loading) {
        <div class="loading">
          <i class="fas fa-spinner fa-spin"></i>
          <p>Chargement des clubs...</p>
        </div>
      }

      @if (error) {
        <div class="error-message">
          <i class="fas fa-exclamation-circle"></i>
          <p>{{ error }}</p>
        </div>
      }

      @if (!loading && !error) {
        <div class="clubs-grid">
          @for (club of filteredClubs; track club.id) {
            <div class="club-card" (click)="selectClub(club)">
              <div class="club-header">
                <div class="club-icon">
                  <i class="fas fa-users"></i>
                </div>
                <div class="club-info">
                  <h3>{{ club.name }}</h3>
                  <p class="club-description">{{ club.description || 'Aucune description' }}</p>
                </div>
              </div>
              
              <div class="club-stats">
                <div class="stat">
                  <i class="fas fa-user-friends"></i>
                  <span>{{ club.memberCount || 0 }} membres</span>
                </div>
                <div class="stat">
                  <i class="fas fa-calendar-alt"></i>
                  <span>{{ club.upcomingEvents || 0 }} événements</span>
                </div>
              </div>

              <div class="club-actions">
                <button class="btn-manage-roles">
                  <i class="fas fa-user-cog"></i>
                  <span>Gérer les rôles</span>
                  <i class="fas fa-arrow-right"></i>
                </button>
              </div>
            </div>
          }
        </div>

        @if (filteredClubs.length === 0) {
          <div class="empty-state">
            <i class="fas fa-users-slash"></i>
            <h3>Aucun club disponible</h3>
            <p>Vous n'avez accès à aucun club pour gérer les rôles.</p>
          </div>
        }
      }
    </div>
  `,
  styles: [`
    .role-management-page {
      max-width: 1200px;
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
        margin-bottom: 1rem;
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

    .loading,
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

    .clubs-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2rem;
    }

    .club-card {
      background: var(--white);
      border-radius: var(--border-radius-lg);
      box-shadow: 0 4px 16px var(--shadow);
      padding: 1.5rem;
      cursor: pointer;
      transition: var(--transition);
      border: 2px solid transparent;

      &:hover {
        transform: translateY(-4px);
        box-shadow: 0 8px 24px var(--shadow-hover);
        border-color: var(--accent);
      }
    }

    .club-header {
      display: flex;
      align-items: flex-start;
      gap: 1rem;
      margin-bottom: 1.5rem;
    }

    .club-icon {
      width: 50px;
      height: 50px;
      background: linear-gradient(135deg, var(--accent), var(--accent-dark));
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;

      i {
        color: var(--white);
        font-size: 1.25rem;
      }
    }

    .club-info {
      flex: 1;

      h3 {
        font-size: 1.25rem;
        font-weight: 600;
        color: var(--text);
        margin: 0 0 0.5rem 0;
      }

      .club-description {
        color: var(--text-light);
        font-size: 0.9rem;
        line-height: 1.4;
        margin: 0;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
    }

    .club-stats {
      display: flex;
      gap: 1rem;
      margin-bottom: 1.5rem;
    }

    .stat {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      color: var(--text-light);
      font-size: 0.9rem;

      i {
        color: var(--accent);
      }
    }

    .club-actions {
      display: flex;
      justify-content: flex-end;
    }

    .btn-manage-roles {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      background: linear-gradient(135deg, var(--accent), var(--accent-dark));
      color: var(--white);
      border: none;
      padding: 0.75rem 1.25rem;
      border-radius: var(--border-radius);
      font-weight: 600;
      cursor: pointer;
      transition: var(--transition);
      font-family: inherit;

      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(255, 105, 180, 0.4);
      }

      i:last-child {
        transition: var(--transition);
      }

      &:hover i:last-child {
        transform: translateX(4px);
      }
    }

    .empty-state {
      text-align: center;
      padding: 4rem 2rem;
      color: var(--text-light);

      i {
        font-size: 4rem;
        color: var(--text-light);
        margin-bottom: 1.5rem;
      }

      h3 {
        font-size: 1.5rem;
        color: var(--text);
        margin-bottom: 0.5rem;
      }

      p {
        font-size: 1rem;
        margin: 0;
      }
    }

    @media (max-width: 768px) {
      .role-management-page {
        padding: 1rem;
      }

      .clubs-grid {
        grid-template-columns: 1fr;
      }

      .club-header {
        flex-direction: column;
        text-align: center;
        gap: 0.75rem;
      }

      .club-stats {
        justify-content: center;
      }
    }
  `]
})
export class RoleManagementComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly clubService = inject(ClubService);
  readonly auth = inject(AuthService);

  clubs: ClubResponse[] = [];
  filteredClubs: ClubResponse[] = [];
  loading = true;
  error = '';

  ngOnInit(): void {
    this.loadClubs();
  }

  loadClubs(): void {
    this.loading = true;
    this.error = '';

    this.clubService.getAll().subscribe({
      next: (clubs) => {
        this.clubs = clubs || [];
        this.filterClubs();
        this.loading = false;
      },
      error: (e) => {
        console.error('Error loading clubs:', e);
        this.error = 'Erreur lors du chargement des clubs';
        this.loading = false;
      }
    });
  }

  filterClubs(): void {
    // Filtrer les clubs selon le rôle de l'utilisateur
    if (this.auth.isAdmin()) {
      // Admin peut voir tous les clubs
      this.filteredClubs = this.clubs;
    } else if (this.auth.isBoardMember()) {
      // Les membres du bureau peuvent voir les clubs où ils sont actifs
      // Pour l'instant, on montre tous les clubs (à améliorer avec les vraies permissions)
      this.filteredClubs = this.clubs;
    } else {
      // Les autres utilisateurs ne peuvent pas gérer les rôles
      this.filteredClubs = [];
    }
  }

  selectClub(club: ClubResponse): void {
    this.router.navigate(['/clubs', club.id, 'roles']);
  }
}
