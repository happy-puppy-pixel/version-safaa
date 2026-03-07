import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { EventService, EventResponse, PageResponse } from '../../core/services/event.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-event-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="events-page">
      <div class="page-header">
        <div class="header-content">
          <div>
            <h1>Événements</h1>
            <p class="subtitle">Découvrez tous les événements organisés par nos clubs</p>
          </div>
          @if (auth.isBoardMember()) {
            <a routerLink="/events/create" class="btn-create">
              <i class="fas fa-plus"></i>
              <span>Créer un événement</span>
            </a>
          }
        </div>
      </div>

      @if (loading) {
        <div class="loading">
          <i class="fas fa-spinner fa-spin"></i>
          <p>Chargement des événements...</p>
        </div>
      }

      <div class="events-grid">
        @for (event of events; track event.id) {
          <div class="event-card">
            <div class="event-image">
              <div class="image-placeholder" [style.background]="getEventGradient(event.type)">
                <i [class]="getEventIcon(event.type)"></i>
              </div>
              <div class="date-overlay">
                <span class="date-day">{{ getDay(event.startDate) }}</span>
                <span class="date-month">{{ getMonth(event.startDate) }}</span>
              </div>
              <span class="type-badge" [class.academic]="event.type === 'ACADEMIC'" [class.festive]="event.type === 'FESTIVE'">
                {{ event.type === 'ACADEMIC' ? 'ÉDUCATIF' : 'FESTIF' }}
              </span>
            </div>
            
            <div class="event-content">
              <div class="event-header">
                <h3>{{ event.title }}</h3>
                <span class="club-name">{{ event.clubName }}</span>
              </div>
              
              <p class="event-description">{{ event.description }}</p>
              
              <div class="event-info">
                <div class="info-item">
                  <i class="fas fa-map-marker-alt"></i>
                  <span>{{ event.location }}</span>
                </div>
                <div class="info-item">
                  <i class="fas fa-clock"></i>
                  <span>{{ formatTime(event.startDate) }}</span>
                </div>
                <div class="info-item">
                  <i class="fas fa-users"></i>
                  <span>{{ event.currentParticipants || 0 }} / {{ event.maxParticipants || '∞' }}</span>
                </div>
              </div>
              
              <div class="event-footer">
                @if (event.type === 'FESTIVE') {
                  <div class="price-badge">
                    <span class="price-label">Membres:</span>
                    <span class="price-value">{{ event.memberPrice }} MAD</span>
                  </div>
                  <div class="price-badge secondary">
                    <span class="price-label">Non-membres:</span>
                    <span class="price-value">{{ event.nonMemberPrice }} MAD</span>
                  </div>
                } @else {
                  <div class="price-badge free">
                    <i class="fas fa-gift"></i>
                    <span>Gratuit</span>
                  </div>
                }
                
                <a [routerLink]="['/events', event.id]" class="btn-view">
                  <span>Voir détails</span>
                  <i class="fas fa-arrow-right"></i>
                </a>
              </div>
            </div>
          </div>
        }
      </div>

      @if (!loading && events.length === 0 && error) {
        <div class="error-message">
          <i class="fas fa-exclamation-circle"></i>
          <p>{{ error }}</p>
        </div>
      }
      
      @if (!loading && events.length === 0 && !error) {
        <div class="empty-state">
          <i class="fas fa-calendar-times"></i>
          <p>Aucun événement disponible pour le moment</p>
        </div>
      }
    </div>
  `,
  styles: [`
    .events-page {
      max-width: 1400px;
    }

    .page-header {
      margin-bottom: 2.5rem;
      
      .header-content {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 1.5rem;
        flex-wrap: wrap;
      }
      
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

      .btn-create {
        padding: 0.875rem 1.5rem;
        background: linear-gradient(135deg, var(--accent), var(--accent-dark));
        color: var(--white);
        border-radius: var(--border-radius);
        font-weight: 600;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        transition: var(--transition);
        text-decoration: none;
        white-space: nowrap;
        
        &:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(135, 206, 235, 0.4);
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

    .events-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
      gap: 2rem;
    }

    .event-card {
      background: var(--white);
      border-radius: var(--border-radius-lg);
      box-shadow: 0 4px 16px var(--shadow);
      overflow: hidden;
      transition: var(--transition);
      display: flex;
      flex-direction: column;
      
      &:hover {
        transform: translateY(-8px);
        box-shadow: 0 12px 32px var(--shadow-hover);
        
        .image-placeholder {
          transform: scale(1.1);
        }
      }
    }

    .event-image {
      position: relative;
      width: 100%;
      height: 200px;
      overflow: hidden;
    }

    .image-placeholder {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: var(--transition);
      
      i {
        font-size: 4rem;
        color: rgba(255, 255, 255, 0.9);
      }
    }

    .date-overlay {
      position: absolute;
      top: 1rem;
      left: 1rem;
      background: rgba(255, 255, 255, 0.95);
      border-radius: var(--border-radius);
      padding: 0.75rem 1rem;
      text-align: center;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      
      .date-day {
        display: block;
        font-size: 1.75rem;
        font-weight: 700;
        color: var(--text);
        line-height: 1;
      }
      
      .date-month {
        display: block;
        font-size: 0.75rem;
        text-transform: uppercase;
        color: var(--text-light);
        margin-top: 0.25rem;
      }
    }

    .type-badge {
      position: absolute;
      top: 1rem;
      right: 1rem;
      padding: 0.5rem 1rem;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 700;
      text-transform: uppercase;
      color: var(--white);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
      
      &.academic {
        background: linear-gradient(135deg, var(--success), #26c965);
      }
      
      &.festive {
        background: linear-gradient(135deg, var(--warning), #ff9500);
      }
    }

    .event-content {
      padding: 1.75rem;
      flex: 1;
      display: flex;
      flex-direction: column;
    }

    .event-header {
      margin-bottom: 1rem;
      
      h3 {
        font-size: 1.5rem;
        font-weight: 600;
        color: var(--text);
        margin-bottom: 0.5rem;
        line-height: 1.3;
      }
      
      .club-name {
        color: var(--accent);
        font-size: 0.9rem;
        font-weight: 500;
      }
    }

    .event-description {
      color: var(--text-light);
      line-height: 1.6;
      margin-bottom: 1.5rem;
      flex: 1;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .event-info {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      margin-bottom: 1.5rem;
      padding-top: 1rem;
      border-top: 1px solid var(--border);
    }

    .info-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      color: var(--text-light);
      font-size: 0.9rem;
      
      i {
        color: var(--accent);
        width: 20px;
        text-align: center;
      }
    }

    .event-footer {
      display: flex;
      align-items: center;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .price-badge {
      padding: 0.5rem 1rem;
      border-radius: var(--border-radius);
      background: rgba(135, 206, 235, 0.1);
      display: flex;
      align-items: center;
      gap: 0.5rem;
      
      &.free {
        background: rgba(46, 213, 115, 0.1);
        color: var(--success);
        font-weight: 600;
        
        i {
          color: var(--success);
        }
      }
      
      &.secondary {
        background: rgba(255, 165, 2, 0.1);
      }
      
      .price-label {
        font-size: 0.75rem;
        color: var(--text-light);
      }
      
      .price-value {
        font-weight: 700;
        color: var(--text);
        font-size: 0.95rem;
      }
    }

    .btn-view {
      margin-left: auto;
      padding: 0.75rem 1.5rem;
      background: linear-gradient(135deg, var(--accent), var(--accent-dark));
      color: var(--white);
      border-radius: var(--border-radius);
      font-weight: 500;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      transition: var(--transition);
      
      &:hover {
        transform: translateX(4px);
        box-shadow: 0 4px 12px rgba(135, 206, 235, 0.4);
      }
    }

    @media (max-width: 768px) {
      .events-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class EventListComponent implements OnInit {
  private readonly eventService = inject(EventService);
  readonly auth = inject(AuthService);

  events: EventResponse[] = [];
  loading = true;
  error = '';

  ngOnInit(): void {
    this.loadEvents();
  }

  private loadEvents(): void {
    this.loading = true;
    this.error = '';
    
    this.eventService.getAll(0, 100).subscribe({
      next: (data) => {
        try {
          const page = data as PageResponse<EventResponse>;
          this.events = (page && page.content) ? page.content : (Array.isArray(data) ? data : []);
          this.loading = false;
        } catch (err) {
          console.error('Error parsing events:', err);
          this.events = [];
          this.loading = false;
          this.error = 'Erreur lors du traitement des données des événements';
        }
      },
      error: (e) => {
        console.error('Error loading events:', e);
        this.events = [];
        if (e.status === 0) {
          this.error = 'Impossible de charger les événements. Vérifiez que le backend est démarré sur http://localhost:8081';
        } else if (e.status === 401 || e.status === 403) {
          this.error = 'Vous devez être connecté pour voir les événements';
        } else if (e.status === 500) {
          this.error = 'L\'endpoint /api/events n\'est pas encore implémenté dans le backend ou rencontre une erreur. Vérifiez les logs du serveur.';
          console.error('Détails erreur 500:', e.error);
        } else {
          this.error = `Erreur lors du chargement des événements (code: ${e.status || 'UNKNOWN'})`;
          if (e.error?.message) {
            this.error += `: ${e.error.message}`;
          }
        }
        this.loading = false;
      }
    });
  }

  getEventGradient(type: string): string {
    return type === 'ACADEMIC' 
      ? 'linear-gradient(135deg, #2ed573, #26c965)'
      : 'linear-gradient(135deg, #ffa502, #ff9500)';
  }

  getEventIcon(type: string): string {
    return type === 'ACADEMIC' 
      ? 'fas fa-graduation-cap'
      : 'fas fa-music';
  }

  getDay(date: string): string {
    return new Date(date).getDate().toString();
  }

  getMonth(date: string): string {
    const months = ['JAN', 'FÉV', 'MAR', 'AVR', 'MAI', 'JUN', 'JUL', 'AOÛ', 'SEP', 'OCT', 'NOV', 'DÉC'];
    return months[new Date(date).getMonth()];
  }

  formatTime(date: string): string {
    const d = new Date(date);
    return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  }
}
