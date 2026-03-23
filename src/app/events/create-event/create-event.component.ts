import { RouterLink } from '@angular/router';

import { Component, inject, OnInit } from '@angular/core';

import { CommonModule } from '@angular/common';

import { FormsModule } from '@angular/forms';

import { ActivatedRoute, Router } from '@angular/router';

import { EventService, EventResponse } from '../../core/services/event.service';

import { ClubService } from '../../core/services/club.service';

import { AuthService } from '../../core/services/auth.service';

import { MembershipService } from '../../core/services/membership.service';



@Component({

  selector: 'app-create-event',

  standalone: true,

  imports: [CommonModule, FormsModule, RouterLink],

  template: `

    <div class="create-event-page">

      <div class="page-header">

        <h1>Créer un événement</h1>

        <a routerLink="/events" class="back-link">

          <i class="fas fa-arrow-left"></i> Retour aux événements

        </a>

      </div>



      @if (loading) {

        <div class="loading">

          <i class="fas fa-spinner fa-spin"></i>

          <p>Chargement...</p>

        </div>

      }



      <div class="form-container">

        <form (ngSubmit)="saveEvent()" class="event-form">

          <div class="form-group">

            <label>

              <i class="fas fa-users"></i>

              Club *

            </label>

            <select [(ngModel)]="eventData.clubId" name="clubId" required [disabled]="isEdit">

              <option value="">Sélectionner un club</option>

              @for (club of myClubs; track club.id) {

                <option [value]="club.id">{{ club.name }}</option>

              }

            </select>

          </div>



          <div class="form-group">

            <label>

              <i class="fas fa-heading"></i>

              Titre *

            </label>

            <input type="text" [(ngModel)]="eventData.title" name="title" required placeholder="Titre de l'événement" />

          </div>



          <div class="form-group">

            <label>

              <i class="fas fa-align-left"></i>

              Description *

            </label>

            <textarea [(ngModel)]="eventData.description" name="description" rows="5" required placeholder="Description détaillée de l'événement"></textarea>

          </div>



          <div class="form-row">

            <div class="form-group">

              <label>

                <i class="fas fa-tag"></i>

                Type *

              </label>

              <select [(ngModel)]="eventData.type" name="type" required>

                <option value="ACADEMIC">Éducatif</option>

                <option value="FESTIVE">Festif</option>

              </select>

            </div>



            <div class="form-group">

              <label>

                <i class="fas fa-map-marker-alt"></i>

                Lieu *

              </label>

              <input type="text" [(ngModel)]="eventData.location" name="location" required placeholder="Lieu de l'événement" />

            </div>

          </div>



          <div class="form-row">

            <div class="form-group">

              <label>

                <i class="fas fa-calendar-alt"></i>

                Date de début *

              </label>

              <input type="datetime-local" [(ngModel)]="eventData.startDate" name="startDate" required />

            </div>



            <div class="form-group">

              <label>

                <i class="fas fa-calendar-check"></i>

                Date de fin *

              </label>

              <input type="datetime-local" [(ngModel)]="eventData.endDate" name="endDate" required />

            </div>

          </div>



          <div class="form-row">

            <div class="form-group">

              <label>

                <i class="fas fa-users"></i>

                Capacité maximale *

              </label>

              <input type="number" [(ngModel)]="eventData.maxParticipants" name="maxParticipants" required min="1" />

            </div>

          </div>



          @if (eventData.type === 'FESTIVE') {

            <div class="form-row">

              <div class="form-group">

                <label>

                  <i class="fas fa-money-bill-wave"></i>

                  Prix membre (MAD) *

                </label>

                <input type="number" [(ngModel)]="eventData.memberPrice" name="memberPrice" required min="0" step="0.01" />

              </div>



              <div class="form-group">

                <label>

                  <i class="fas fa-money-bill-wave"></i>

                  Prix non-membre (MAD) *

                </label>

                <input type="number" [(ngModel)]="eventData.nonMemberPrice" name="nonMemberPrice" required min="0" step="0.01" />

              </div>

            </div>

          }



          @if (error) {

            <div class="error-message">

              <i class="fas fa-exclamation-circle"></i>

              <span>{{ error }}</span>

            </div>

          }



          <div class="form-actions">

            <button type="button" class="btn-cancel" (click)="router.navigate(['/events'])">Annuler</button>

            <button type="submit" class="btn-save" [disabled]="saving">

              @if (saving) {

                <i class="fas fa-spinner fa-spin"></i>

                <span>Enregistrement...</span>

              } @else {

                <i class="fas fa-save"></i>

                <span>{{ isEdit ? 'Modifier' : 'Créer' }}</span>

              }

            </button>

          </div>

        </form>

      </div>

    </div>

  `,

  styles: [`

    .create-event-page {

      max-width: 900px;

    }



    .page-header {

      margin-bottom: 2rem;



      h1 {

        font-size: 2.5rem;

        font-weight: 700;

        color: var(--text);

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



    .form-container {

      background: var(--white);

      border-radius: var(--border-radius-lg);

      box-shadow: 0 4px 16px var(--shadow);

      padding: 2.5rem;

    }



    .event-form {

      display: flex;

      flex-direction: column;

      gap: 1.5rem;

    }



    .form-row {

      display: grid;

      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));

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



        i {

          color: var(--accent);

        }

      }



      input,

      select,

      textarea {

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



        &:disabled {

          background: var(--bg);

          opacity: 0.6;

        }

      }



      textarea {

        resize: vertical;

        min-height: 100px;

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



    .form-actions {

      display: flex;

      gap: 1rem;

      justify-content: flex-end;

      margin-top: 1rem;

    }



    .btn-cancel,

    .btn-save {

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



    .btn-save {

      background: linear-gradient(135deg, var(--accent), var(--accent-dark));

      color: var(--white);



      &:hover:not(:disabled) {

        transform: translateY(-2px);

        box-shadow: 0 4px 12px rgba(135, 206, 235, 0.4);

      }



      &:disabled {

        opacity: 0.6;

        cursor: not-allowed;

      }

    }



    @media (max-width: 768px) {

      .form-row {

        grid-template-columns: 1fr;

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

export class CreateEventComponent implements OnInit {

  private readonly route = inject(ActivatedRoute);

  readonly router = inject(Router);

  private readonly eventService = inject(EventService);

  private readonly clubService = inject(ClubService);

  private readonly membershipService = inject(MembershipService);

  readonly auth = inject(AuthService);



  isEdit = false;

  eventId: number | null = null;

  loading = false;

  saving = false;

  error = '';

  myClubs: any[] = [];



  eventData: Partial<EventResponse> = {

    clubId: 0,

    title: '',

    description: '',

    type: 'ACADEMIC',

    location: '',

    startDate: '',

    endDate: '',

    maxParticipants: 50,

    memberPrice: 0,

    nonMemberPrice: 0

  };



  ngOnInit(): void {

    this.eventId = Number(this.route.snapshot.paramMap.get('id'));

    this.isEdit = !!this.eventId;



    this.loadMyClubs();



    if (this.isEdit && this.eventId) {

      this.loadEvent();

    }

  }



  loadMyClubs(): void {

    this.membershipService.getMy().subscribe({

      next: (memberships) => {

        const clubIds = [...new Set(memberships.map(m => m.clubId))];

        clubIds.forEach(id => {

          this.clubService.getById(id).subscribe({

            next: (club) => {

              this.myClubs.push(club);

            }

          });

        });

      }

    });

  }



  loadEvent(): void {

    if (!this.eventId) return;



    this.loading = true;

    this.eventService.getById(this.eventId).subscribe({

      next: (event) => {

        this.eventData = {

          ...event,

          startDate: new Date(event.startDate).toISOString().slice(0, 16),

          endDate: new Date(event.endDate).toISOString().slice(0, 16)

        };

        this.loading = false;

      },

      error: () => {

        this.error = 'Erreur lors du chargement de l\'événement';

        this.loading = false;

      }

    });

  }



  saveEvent(): void {

    this.saving = true;

    this.error = '';



    const data = {

      ...this.eventData,

      startDate: new Date(this.eventData.startDate!).toISOString(),

      endDate: new Date(this.eventData.endDate!).toISOString()

    };



    if (this.isEdit && this.eventId) {

      this.eventService.update(this.eventId, data).subscribe({

        next: () => {

          this.router.navigate(['/events', this.eventId]);

        },

      error: (e) => {

        this.saving = false;

        if (e.status === 404 || e.status === 500) {

          this.error = 'L\'endpoint PUT /api/events/{id} n\'est pas encore implémenté dans le backend. Cette fonctionnalité sera disponible une fois l\'endpoint créé.';

          console.error('Détails erreur:', e.error);

        } else {

          this.error = e.error?.message || 'Erreur lors de la modification';

        }

      }

      });

    } else {

      this.eventService.create(data).subscribe({

        next: (event) => {

          this.router.navigate(['/events', event.id]);

        },

        error: (e) => {

          this.saving = false;

          if (e.status === 404 || e.status === 500) {

            this.error = 'L\'endpoint POST /api/events n\'est pas encore implémenté dans le backend. Cette fonctionnalité sera disponible une fois l\'endpoint créé.';

            console.error('Détails erreur:', e.error);

          } else {

            this.error = e.error?.message || 'Erreur lors de la création';

          }

        }

      });

    }

  }

}

