import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ClubService } from '../core/services/club.service';
import { EventService, EventResponse, PageResponse } from '../core/services/event.service';
import { MembershipService, MembershipResponse } from '../core/services/membership.service';
import { AuthService } from '../core/services/auth.service';

interface StatCard {
  title: string;
  value: number | string;
  icon: string;
  color: string;
  gradient: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="dashboard">
      <div class="dashboard-header">
        <h1>Tableau de bord</h1>
        <p class="subtitle">Bienvenue sur la plateforme ESTudeNt Clubs</p>
      </div>

      @if (loading) {
        <div class="loading">
          <i class="fas fa-spinner fa-spin"></i>
          <p>Chargement des statistiques...</p>
        </div>
      }

      @if (error) {
        <div class="error-message">
          <i class="fas fa-exclamation-circle"></i>
          <p>{{ error }}</p>
        </div>
      }

      @if (!loading && !error) {
        <div class="stats-grid">
          @for (stat of stats; track stat.title) {
            <div class="stat-card" [style.background]="stat.gradient">
              <div class="stat-icon" [style.background]="stat.color">
                <i [class]="stat.icon"></i>
              </div>
              <div class="stat-content">
                <h3 class="stat-value">{{ stat.value }}</h3>
                <p class="stat-title">{{ stat.title }}</p>
              </div>
            </div>
          }
        </div>
      }

      <div class="quick-actions">
        <h2>Actions rapides</h2>
        <div class="actions-grid">
          <a routerLink="/clubs" class="action-card">
            <i class="fas fa-users"></i>
            <span>Voir les clubs</span>
            <i class="fas fa-arrow-right"></i>
          </a>
          <a routerLink="/events" class="action-card">
            <i class="fas fa-calendar-alt"></i>
            <span>Voir les événements</span>
            <i class="fas fa-arrow-right"></i>
          </a>
          <a *ngIf="!auth.isBoardMember()" routerLink="/clubs" class="action-card">
            <i class="fas fa-user-plus"></i>
            <span>Rejoindre un club</span>
            <i class="fas fa-arrow-right"></i>
          </a>

          @if (auth.isBoardMember()) {
            <a routerLink="/members" class="action-card">
              <i class="fas fa-user-friends"></i>
              <span>Gérer les membres</span>
              <i class="fas fa-arrow-right"></i>
            </a>
          }


        </div>
      </div>

      @if (!loading && !error && upcomingEventsList.length > 0) {
        <div class="upcoming-section">
          <h2>Prochains événements</h2>
          <div class="upcoming-list">
            @for (ev of upcomingEventsList; track ev.id) {
              <a [routerLink]="['/events', ev.id]" class="upcoming-item">
                <span class="upcoming-title">{{ ev.title }}</span>
                <span class="upcoming-meta">{{ formatEventDate(ev.startDate) }} — {{ ev.clubName }}</span>
              </a>
            }
          </div>
        </div>
      }

      @if (isLoggedIn && myClubs.length > 0) {
        <div class="my-clubs-section">
          <h2>Mes clubs</h2>
          <div class="my-clubs-list">
            @for (m of myClubs; track m.id) {
              <a [routerLink]="['/clubs', m.clubId]" class="my-club-item">
                <i class="fas fa-users"></i>
                <span>{{ m.clubName }}</span>
                <span class="status-badge" [class.active]="m.status === 'ACTIVE'">{{ m.status === 'ACTIVE' ? 'Actif' : m.status }}</span>
              </a>
            }
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .dashboard {
      max-width: 1400px;
      width: 100%;
    }

    .dashboard-header {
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

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
      margin-bottom: 3rem;
    }

    .stat-card {
      background: var(--white);
      padding: 28px;
      border-radius: var(--border-radius-lg);
      box-shadow: 0 4px 16px var(--shadow);
      display: flex;
      align-items: center;
      gap: 1.5rem;
      transition: var(--transition);
      position: relative;
      overflow: hidden;

      &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 4px;
        background: var(--gradient);
      }

      &:hover {
        transform: translateY(-8px);
        box-shadow: 0 8px 24px var(--shadow-hover);
      }
    }

    .stat-icon {
      width: 75px;
      height: 75px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;

      i {
        font-size: 2rem;
        color: var(--white);
      }
    }

    .stat-content {
      flex: 1;

      .stat-value {
        font-size: 2.5rem;
        font-weight: 700;
        color: var(--text);
        margin-bottom: 0.25rem;
        line-height: 1;
      }

      .stat-title {
        color: var(--text-light);
        font-size: 0.95rem;
        font-weight: 500;
        margin: 0;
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
      margin-bottom: 2rem;

      i {
        color: var(--danger);
      }
    }

    .quick-actions {
      margin-top: 3rem;

      h2 {
        font-size: 1.75rem;
        font-weight: 600;
        color: var(--text);
        margin-bottom: 1.5rem;
      }
    }

    .actions-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 1.5rem;
    }

    .action-card {
      background: var(--white);
      padding: 2rem;
      border-radius: var(--border-radius-lg);
      box-shadow: 0 4px 16px var(--shadow);
      display: flex;
      align-items: center;
      gap: 1rem;
      transition: var(--transition);
      color: var(--text);
      cursor: pointer;
      text-decoration: none;

      &:hover {
        transform: translateY(-4px);
        box-shadow: 0 8px 24px var(--shadow-hover);

        i:last-child {
          transform: translateX(4px);
        }
      }

      i:first-child {
        font-size: 2rem;
        color: var(--accent);
        width: 50px;
        text-align: center;
      }

      span {
        flex: 1;
        font-weight: 500;
        font-size: 1.1rem;
      }

      i:last-child {
        color: var(--text-light);
        transition: var(--transition);
      }
    }

    .upcoming-section, .my-clubs-section {
      margin-top: 3rem;

      h2 {
        font-size: 1.75rem;
        font-weight: 600;
        color: var(--text);
        margin-bottom: 1.5rem;
      }
    }

    .upcoming-list, .my-clubs-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .upcoming-item, .my-club-item {
      background: var(--white);
      padding: 1rem 1.25rem;
      border-radius: var(--border-radius);
      box-shadow: 0 4px 16px var(--shadow);
      display: flex;
      align-items: center;
      gap: 1rem;
      transition: var(--transition);
      color: var(--text);
      text-decoration: none;
      cursor: pointer;

      &:hover {
        transform: translateX(4px);
        box-shadow: 0 6px 20px var(--shadow-hover);
      }
    }

    .upcoming-title, .my-club-item span:first-of-type {
      font-weight: 600;
      flex: 1;
    }

    .upcoming-meta {
      color: var(--text-light);
      font-size: 0.9rem;
    }

    .my-club-item {
      .status-badge {
        padding: 0.25rem 0.6rem;
        border-radius: 20px;
        font-size: 0.75rem;
        font-weight: 600;
        background: rgba(255, 165, 2, 0.1);
        color: var(--warning);
        &.active {
          background: rgba(46, 213, 115, 0.1);
          color: var(--success);
        }
      }

      i {
        color: var(--accent);
      }
    }

    @media (max-width: 768px) {
      .stats-grid {
        grid-template-columns: 1fr;
      }

      .actions-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
  private readonly clubService = inject(ClubService);
  private readonly eventService = inject(EventService);
  private readonly membershipService = inject(MembershipService);
  readonly auth = inject(AuthService);

  stats: StatCard[] = [];
  loading = true;
  error = '';
  upcomingEventsList: EventResponse[] = [];
  myClubs: MembershipResponse[] = [];
  isLoggedIn = false;

  ngOnInit(): void {
    this.isLoggedIn = this.auth.isLoggedIn();
    this.loadStats();
    if (this.isLoggedIn) {
      this.loadMyClubs();
    }
  }

  private loadMyClubs(): void {
    this.membershipService.getMy().subscribe({
      next: (list) => {
        this.myClubs = list || [];
      },
      error: () => {
        this.myClubs = [];
      }
    });
  }

  formatEventDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  private loadStats(): void {
    this.loading = true;
    this.error = '';

    // Charger les clubs
    this.clubService.getAll().subscribe({
      next: (clubs) => {
        const clubList = clubs || [];
        const clubsCount = clubList.length;
        const totalMembersFromClubs = clubList.reduce((sum, c) => sum + (c.memberCount || 0), 0);

        // Charger les événements
        this.eventService.getAll(0, 100).subscribe({
          next: (eventsPage) => {
            try {
              const page = eventsPage as PageResponse<EventResponse>;
              const content: EventResponse[] = page?.content ?? (Array.isArray(eventsPage) ? eventsPage : []);
              const eventsCount = content.length;
              const now = new Date();
              const upcoming = content
                .filter((e: EventResponse) => e.startDate && new Date(e.startDate) > now)
                .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())
                .slice(0, 5);
              this.upcomingEventsList = upcoming;

              const membersCount = totalMembersFromClubs;
              const upcomingCount = content.filter((e: EventResponse) => e.startDate && new Date(e.startDate) > now).length;

              const statsList: StatCard[] = [
                {
                  title: 'Clubs',
                  value: clubsCount,
                  icon: 'fas fa-users',
                  color: 'linear-gradient(135deg, #ff69b4, #ff1493)',
                  gradient: 'linear-gradient(135deg, rgba(255, 105, 180, 0.1), rgba(255, 20, 147, 0.1))'
                },
                {
                  title: 'Événements',
                  value: eventsCount,
                  icon: 'fas fa-calendar-alt',
                  color: 'linear-gradient(135deg, #ffa502, #ff9500)',
                  gradient: 'linear-gradient(135deg, rgba(255, 165, 2, 0.1), rgba(255, 149, 0, 0.1))'
                },
                {
                  title: 'Prochains événements',
                  value: upcomingCount,
                  icon: 'fas fa-clock',
                  color: 'linear-gradient(135deg, #ff4757, #ee5a6f)',
                  gradient: 'linear-gradient(135deg, rgba(255, 71, 87, 0.1), rgba(238, 90, 111, 0.1))'
                }
              ];
              if (this.auth.isBoardMember()) {
                statsList.splice(2, 0, {
                  title: 'Membres (tous clubs)',
                  value: membersCount,
                  icon: 'fas fa-user-friends',
                  color: 'linear-gradient(135deg, #2ed573, #26c965)',
                  gradient: 'linear-gradient(135deg, rgba(46, 213, 115, 0.1), rgba(38, 201, 101, 0.1))'
                });
              }
              this.stats = statsList;
              this.loading = false;
            } catch (err) {
              console.error('Error parsing events:', err);
              this.stats = [{
                title: 'Clubs',
                value: clubsCount,
                icon: 'fas fa-users',
                color: 'linear-gradient(135deg, #ff69b4, #ff1493)',
                gradient: 'linear-gradient(135deg, rgba(255, 105, 180, 0.1), rgba(255, 20, 147, 0.1))'
              }];
              this.loading = false;
            }
          },
          error: (e) => {
            console.error('Error loading events:', e);
            // Afficher au moins les stats des clubs même si les événements échouent
            this.stats = [{
              title: 'Clubs',
              value: clubsCount,
              icon: 'fas fa-users',
              color: 'linear-gradient(135deg, #87CEEB, #6E8DA0)',
              gradient: 'linear-gradient(135deg, rgba(135, 206, 235, 0.1), rgba(110, 141, 160, 0.1))'
            }];
            if (e.status !== 500) {
              this.setError(e, 'événements');
            }
            this.loading = false;
          }
        });
      },
      error: (e) => {
        console.error('Error loading clubs:', e);
        if (e.status !== 500) {
          this.setError(e, 'clubs');
        } else {
          this.error = 'Le backend n\'a pas encore implémenté tous les endpoints. Certaines fonctionnalités peuvent ne pas être disponibles.';
        }
        this.loading = false;
      }
    });
  }

  private setError(e: { status?: number }, context: string): void {
    if (e.status === 0) {
      this.error = 'Impossible de charger les statistiques. Vérifiez que le backend est démarré sur http://localhost:8081';
    } else {
      this.error = `Erreur lors du chargement des ${context} (code: ${e.status || 'UNKNOWN'})`;
    }
  }
}
