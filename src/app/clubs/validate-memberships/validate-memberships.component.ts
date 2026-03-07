import { RouterLink } from '@angular/router';
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MembershipService, MembershipResponse } from '../../core/services/membership.service';
import { ClubService } from '../../core/services/club.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-validate-memberships',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="validate-memberships-page">
      <div class="page-header">
        <h1>Valider les adhésions</h1>
        <p class="subtitle">{{ clubName }}</p>
        <a routerLink="/clubs" class="back-link">
          <i class="fas fa-arrow-left"></i> Retour aux clubs
        </a>
      </div>

      @if (loading) {
        <div class="loading">
          <i class="fas fa-spinner fa-spin"></i>
          <p>Chargement...</p>
        </div>
      }

      @if (error) {
        <div class="error-message">
          <i class="fas fa-exclamation-circle"></i>
          <p>{{ error }}</p>
        </div>
      }

      @if (!loading && !error) {
        <div class="memberships-list">
          @if (pendingMemberships.length === 0) {
            <div class="empty-state">
              <i class="fas fa-check-circle"></i>
              <p>Aucune demande d'adhésion en attente</p>
            </div>
          } @else {
            @for (membership of pendingMemberships; track membership.id) {
              <div class="membership-card">
                <div class="member-info">
                  <div class="member-avatar">
                    {{ getInitials(membership.studentFirstName, membership.studentLastName) }}
                  </div>
                  <div class="member-details">
                    <h3>{{ membership.studentFirstName }} {{ membership.studentLastName }}</h3>
                    <p class="member-email">{{ membership.studentEmail }}</p>
                    <p class="request-date">Demandé le {{ formatDate(membership.startDate) }}</p>
                  </div>
                </div>
                <div class="membership-actions">
                  <button class="btn-approve" (click)="validate(membership.id)" [disabled]="processing === membership.id">
                    @if (processing === membership.id) {
                      <i class="fas fa-spinner fa-spin"></i>
                    } @else {
                      <i class="fas fa-check"></i>
                    }
                    <span>Valider</span>
                  </button>
                  <button class="btn-reject" (click)="reject(membership.id)" [disabled]="processing === membership.id">
                    <i class="fas fa-times"></i>
                    <span>Rejeter</span>
                  </button>
                </div>
              </div>
            }
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .validate-memberships-page {
      max-width: 1000px;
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

    .memberships-list {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .membership-card {
      background: var(--white);
      border-radius: var(--border-radius-lg);
      box-shadow: 0 4px 16px var(--shadow);
      padding: 2rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 2rem;
      transition: var(--transition);

      &:hover {
        box-shadow: 0 8px 24px var(--shadow-hover);
      }
    }

    .member-info {
      display: flex;
      align-items: center;
      gap: 1.5rem;
      flex: 1;
    }

    .member-avatar {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--accent), var(--accent-dark));
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--white);
      font-weight: 600;
      font-size: 1.25rem;
      flex-shrink: 0;
    }

    .member-details {
      flex: 1;

      h3 {
        font-size: 1.25rem;
        font-weight: 600;
        color: var(--text);
        margin-bottom: 0.5rem;
      }

      .member-email {
        color: var(--text-light);
        margin-bottom: 0.5rem;
      }

      .request-date {
        color: var(--text-light);
        font-size: 0.9rem;
      }
    }

    .membership-actions {
      display: flex;
      gap: 1rem;
    }

    .btn-approve,
    .btn-reject {
      padding: 0.875rem 1.5rem;
      border-radius: var(--border-radius);
      font-weight: 600;
      display: flex;
      align-items: center;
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

    @media (max-width: 768px) {
      .membership-card {
        flex-direction: column;
        align-items: flex-start;
      }

      .membership-actions {
        width: 100%;

        button {
          flex: 1;
        }
      }
    }
  `]
})
export class ValidateMembershipsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  readonly router = inject(Router);
  private readonly membershipService = inject(MembershipService);
  private readonly clubService = inject(ClubService);
  readonly auth = inject(AuthService);

  clubId: number = 0;
  clubName = '';
  loading = true;
  error = '';
  pendingMemberships: MembershipResponse[] = [];
  processing: number | null = null;

  ngOnInit(): void {
    this.clubId = Number(this.route.snapshot.paramMap.get('clubId'));
    if (!this.clubId) {
      this.error = 'Club non spécifié';
      this.loading = false;
      return;
    }
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    this.error = '';

    this.clubService.getById(this.clubId).subscribe({
      next: (club) => {
        this.clubName = club.name;
        this.loadPendingMemberships();
      },
      error: (e) => {
        this.loading = false;
        if (e.status === 500) {
          this.error = 'L\'endpoint /api/clubs/{id} rencontre une erreur. Vérifiez les logs du serveur.';
        } else {
          this.error = 'Erreur lors du chargement du club';
        }
      }
    });
  }

  loadPendingMemberships(): void {
    this.membershipService.getPendingByClub(this.clubId).subscribe({
      next: (memberships) => {
        this.pendingMemberships = memberships || [];
        this.loading = false;
      },
      error: (e) => {
        this.loading = false;
        if (e.status === 404 || e.status === 500) {
          this.error = 'L\'endpoint /api/memberships/club/{id}/pending n\'est pas encore implémenté dans le backend. Cette fonctionnalité sera disponible une fois l\'endpoint créé.';
          console.error('Détails erreur:', e.error);
        } else {
          this.error = 'Erreur lors du chargement des demandes';
        }
      }
    });
  }

  validate(membershipId: number): void {
    this.processing = membershipId;
    this.membershipService.validate(membershipId).subscribe({
      next: () => {
        this.loadPendingMemberships();
        this.processing = null;
        alert('Adhésion validée avec succès !');
      },
      error: (e) => {
        this.processing = null;
        alert('Erreur: ' + (e.error?.message || 'Erreur inconnue'));
      }
    });
  }

  reject(membershipId: number): void {
    if (!confirm('Voulez-vous vraiment rejeter cette demande d\'adhésion ?')) return;

    this.processing = membershipId;
    this.membershipService.reject(membershipId).subscribe({
      next: () => {
        this.loadPendingMemberships();
        this.processing = null;
        alert('Demande rejetée');
      },
      error: (e) => {
        this.processing = null;
        alert('Erreur: ' + (e.error?.message || 'Erreur inconnue'));
      }
    });
  }

  getInitials(firstName: string, lastName: string): string {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  }

  formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  }
}
