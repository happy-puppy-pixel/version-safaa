import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { EventService, EventResponse } from '../../core/services/event.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-event-detail',
  standalone: true,
  imports: [RouterLink, CommonModule],
  template: `
    <div class="event-detail">
      <a routerLink="/events" class="back-link">
        <i class="fas fa-arrow-left"></i> Retour aux événements
      </a>
      @if (loading) {
        <div class="loading">
          <i class="fas fa-spinner fa-spin"></i>
          <p>Chargement...</p>
        </div>
      }
      @if (event && !loading) {
        <div class="event-header">
          <div>
            <h1>{{ event.title }}</h1>
            <span class="event-type-badge" [class.academic]="event.type === 'ACADEMIC'" [class.festive]="event.type === 'FESTIVE'">
              {{ event.type === 'ACADEMIC' ? 'ÉDUCATIF' : 'FESTIF' }}
            </span>
          </div>
          @if (auth.isBoardMember()) {
            <a [routerLink]="['/events', event.id, 'edit']" class="btn-edit">
              <i class="fas fa-edit"></i>
              <span>Modifier</span>
            </a>
          }
        </div>
        
        <div class="event-content">
          <div class="event-section">
            <h2><i class="fas fa-align-left"></i> Description</h2>
            <p>{{ event.description }}</p>
          </div>

          <div class="event-info-grid">
            <div class="info-card">
              <i class="fas fa-users"></i>
              <div>
                <span class="info-label">Club</span>
                <span class="info-value">{{ event.clubName }}</span>
              </div>
            </div>
            <div class="info-card">
              <i class="fas fa-map-marker-alt"></i>
              <div>
                <span class="info-label">Lieu</span>
                <span class="info-value">{{ event.location }}</span>
              </div>
            </div>
            <div class="info-card">
              <i class="fas fa-calendar"></i>
              <div>
                <span class="info-label">Date de début</span>
                <span class="info-value">{{ formatDate(event.startDate) }}</span>
              </div>
            </div>
            <div class="info-card">
              <i class="fas fa-calendar-check"></i>
              <div>
                <span class="info-label">Date de fin</span>
                <span class="info-value">{{ formatDate(event.endDate) }}</span>
              </div>
            </div>
            <div class="info-card">
              <i class="fas fa-users"></i>
              <div>
                <span class="info-label">Participants</span>
                <span class="info-value">{{ event.currentParticipants }} / {{ event.maxParticipants }}</span>
              </div>
            </div>
            @if (event.type === 'FESTIVE') {
              <div class="info-card">
                <i class="fas fa-money-bill-wave"></i>
                <div>
                  <span class="info-label">Prix membre</span>
                  <span class="info-value">{{ event.memberPrice }} MAD</span>
                </div>
              </div>
              <div class="info-card">
                <i class="fas fa-money-bill-wave"></i>
                <div>
                  <span class="info-label">Prix non-membre</span>
                  <span class="info-value">{{ event.nonMemberPrice }} MAD</span>
                </div>
              </div>
            }
          </div>

          @if (auth.isLoggedIn()) {
            <div class="event-actions">
              <a [routerLink]="['/events', event.id, 'register']" class="btn-register">
                <i class="fas fa-user-plus"></i>
                <span>S'inscrire</span>
              </a>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .event-detail {
      max-width: 1000px;
      padding: 2rem;
    }

    .back-link {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      color: var(--accent);
      text-decoration: none;
      font-weight: 500;
      margin-bottom: 2rem;
      transition: var(--transition);
      
      &:hover {
        color: var(--accent-dark);
      }
    }

    .loading {
      text-align: center;
      padding: 4rem 2rem;
      color: var(--text-light);
      
      i {
        font-size: 3rem;
        margin-bottom: 1rem;
        color: var(--accent);
      }
    }

    .event-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 2rem;
      gap: 1.5rem;
      flex-wrap: wrap;
      
      h1 {
        font-size: 2.5rem;
        font-weight: 700;
        color: var(--text);
        margin-bottom: 1rem;
      }
    }

    .event-type-badge {
      padding: 0.5rem 1rem;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 700;
      text-transform: uppercase;
      display: inline-block;
      
      &.academic {
        background: rgba(46, 213, 115, 0.1);
        color: var(--success);
      }
      
      &.festive {
        background: rgba(255, 165, 2, 0.1);
        color: var(--warning);
      }
    }

    .btn-edit {
      padding: 0.875rem 1.5rem;
      background: transparent;
      border: 2px solid var(--accent);
      color: var(--accent);
      border-radius: var(--border-radius);
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      text-decoration: none;
      transition: var(--transition);
      white-space: nowrap;
      
      &:hover {
        background: var(--accent);
        color: var(--white);
      }
    }

    .event-content {
      background: var(--white);
      border-radius: var(--border-radius-lg);
      box-shadow: 0 4px 16px var(--shadow);
      padding: 2rem;
    }

    .event-section {
      margin-bottom: 2rem;
      
      h2 {
        font-size: 1.5rem;
        font-weight: 600;
        color: var(--text);
        margin-bottom: 1rem;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        
        i {
          color: var(--accent);
        }
      }
      
      p {
        color: var(--text-light);
        line-height: 1.6;
      }
    }

    .event-info-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2rem;
    }

    .info-card {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1.5rem;
      background: rgba(135, 206, 235, 0.05);
      border-radius: var(--border-radius);
      
      i {
        font-size: 2rem;
        color: var(--accent);
      }
      
      div {
        display: flex;
        flex-direction: column;
      }
      
      .info-label {
        font-size: 0.85rem;
        color: var(--text-light);
        margin-bottom: 0.25rem;
      }
      
      .info-value {
        font-weight: 600;
        color: var(--text);
        font-size: 1.1rem;
      }
    }

    .event-actions {
      padding-top: 2rem;
      border-top: 1px solid var(--border);
    }

    .btn-register {
      padding: 1rem 2rem;
      background: linear-gradient(135deg, var(--accent), var(--accent-dark));
      color: var(--white);
      border-radius: var(--border-radius);
      font-weight: 600;
      font-size: 1.1rem;
      display: inline-flex;
      align-items: center;
      gap: 0.75rem;
      text-decoration: none;
      transition: var(--transition);
      
      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 20px rgba(135, 206, 235, 0.4);
      }
    }

    @media (max-width: 768px) {
      .event-info-grid {
        grid-template-columns: 1fr;
      }
      
      .event-header {
        flex-direction: column;
      }
    }
  `]
})
export class EventDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly eventService = inject(EventService);
  readonly auth = inject(AuthService);

  event: EventResponse | null = null;
  loading = true;

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      this.loading = false;
      return;
    }
    this.eventService.getById(id).subscribe({
      next: (e) => { this.event = e; this.loading = false; },
      error: () => { this.loading = false; }
    });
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
