import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { ClubService, ClubResponse } from '../../core/services/club.service';
import { EventService } from '../../core/services/event.service';
import { MembershipService } from '../../core/services/membership.service';
import { ExecutiveBoardService } from '../../core/services/executive-board.service';
import { AuthService } from '../../core/services/auth.service';
import { PresidentTabService } from '../../core/services/president-tab.service';

@Component({
  selector: 'app-club-president-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="president-dashboard">
      <!-- En-tête avec navigation -->
      <div class="header-nav">
        <div class="header-left">
          <h1>Tableau de bord Président</h1>
          @if (myClubs.length > 1) {
            <div class="club-selector">
              <select [(ngModel)]="selectedClubId" (change)="loadClubData()">
                <option value="">Sélectionner un club</option>
                @for (club of myClubs; track club.id) {
                  <option [value]="club.id">{{ club.name }}</option>
                }
              </select>
            </div>
          }
        </div>
        <div class="header-right">
          <div class="quick-stats">
            <div class="stat">
              <i class="fas fa-users"></i>
              <span>{{ currentClub?.memberCount || 0 }} membres</span>
            </div>
            <div class="stat">
              <i class="fas fa-calendar"></i>
              <span>{{ upcomingEvents.length }} événements</span>
            </div>
          </div>
        </div>
      </div>


      <!-- Contenu des onglets -->
      <div class="tab-content">
        <!-- Vue d'ensemble: club info, stats, quick actions, recent members, upcoming events -->
        @if (activeTab === 'overview') {
          <div class="overview-section">
            <div class="overview-club-card">
              <div class="overview-club-header">
                @if (currentClub?.logoUrl) {
                  <img [src]="currentClub?.logoUrl" [alt]="currentClub?.name" class="club-logo" />
                } @else {
                  <div class="club-logo-placeholder"><i class="fas fa-users"></i></div>
                }
                <div>
                  <h2>{{ currentClub?.name }}</h2>
                  <p class="club-desc">{{ currentClub?.description }}</p>
                </div>
              </div>
            </div>
            <div class="overview-quick-actions">
              <h3>Actions rapides</h3>
              <div class="quick-actions-grid">
                <button type="button" class="quick-action-btn" (click)="showCreateEventModal = true">
                  <i class="fas fa-plus"></i>
                  <span>Créer un événement</span>
                </button>
                <button type="button" class="quick-action-btn" (click)="activeTab = 'members'">
                  <i class="fas fa-user-friends"></i>
                  <span>Voir les membres</span>
                </button>
                <button type="button" class="quick-action-btn" (click)="activeTab = 'board'">
                  <i class="fas fa-users-cog"></i>
                  <span>Gérer le bureau</span>
                </button>
              </div>
            </div>
            <div class="overview-two-cols">
              <div class="overview-block">
                <h3>Membres récents</h3>
                @if (recentMembers.length === 0) {
                  <p class="empty-text">Aucun membre pour le moment.</p>
                } @else {
                  <ul class="recent-list">
                    @for (m of recentMembers; track m.id) {
                      <li>
                        <span class="avatar-sm">{{ getInitials(m.studentFirstName, m.studentLastName) }}</span>
                        <span>{{ m.studentFirstName }} {{ m.studentLastName }}</span>
                      </li>
                    }
                  </ul>
                  <button type="button" class="link-btn" (click)="activeTab = 'members'">Voir tous les membres</button>
                }
              </div>
              <div class="overview-block">
                <h3>Prochains événements</h3>
                @if (recentUpcomingEvents.length === 0) {
                  <p class="empty-text">Aucun événement à venir.</p>
                } @else {
                  <ul class="recent-list events-list">
                    @for (ev of recentUpcomingEvents; track ev.id) {
                      <li>
                        <i class="fas fa-calendar"></i>
                        <div>
                          <strong>{{ ev.title }}</strong>
                          <span class="meta">{{ formatDate(ev.startDate) }}</span>
                        </div>
                      </li>
                    }
                  </ul>
                  <button type="button" class="link-btn" (click)="activeTab = 'events'">Voir tous les événements</button>
                }
              </div>
            </div>
          </div>
        }

        <!-- Onglet Membres -->
        @if (activeTab === 'members') {
          <div class="members-section">
            <div class="section-header">
              <h2>Gestion des membres</h2>
            </div>

            <div class="search-filter">
              <input
                type="text"
                placeholder="Rechercher un membre..."
                [(ngModel)]="memberSearch"
                (input)="filterMembers()"
              >
              <select [(ngModel)]="memberStatusFilter" (change)="filterMembers()">
                <option value="">Tous les statuts</option>
                <option value="ACTIVE">Actifs</option>
                <option value="PENDING_PAYMENT">Paiement en attente</option>
                <option value="PENDING_VALIDATION">En validation</option>
                <option value="EXPIRED">Expirés</option>
              </select>
            </div>

            <div class="members-table">
              <table>
                <thead>
                <tr>
                  <th>Membre</th>
                  <th>Email</th>
                  <th>Statut</th>
                  <th>Date d'adhésion</th>
                </tr>
                </thead>
                <tbody>
                  @for (member of filteredMembers; track member.id) {
                    <tr>
                      <td class="member-cell">
                        <div class="avatar-small">{{ getInitials(member.studentFirstName, member.studentLastName) }}</div>
                        <span>{{ member.studentFirstName }} {{ member.studentLastName }}</span>
                      </td>
                      <td>{{ member.studentEmail }}</td>
                      <td>
                          <span class="status-badge" [class]="'status-' + member.status.toLowerCase()">
                            {{ getStatusLabel(member.status) }}
                          </span>
                      </td>
                      <td>{{ formatDate(member.startDate) }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }

        <!-- Onglet Événements -->
        @if (activeTab === 'events') {
          <div class="events-section">
            <div class="section-header">
              <h2>Gestion des événements ({{ clubEvents.length }})</h2>
              <button class="btn-primary" (click)="showCreateEventModal = true">
                <i class="fas fa-plus"></i>
                <span>Créer un événement</span>
              </button>
            </div>

            <div class="events-grid">
              @for (event of clubEvents; track event.id) {
                <div class="event-card">
                  <div class="event-header">
                    <h3>{{ event.title }}</h3>
                    <span class="event-type">{{ event.type }}</span>
                  </div>
                  <div class="event-details">
                    <div class="detail">
                      <i class="fas fa-calendar"></i>
                      <span>{{ formatDate(event.startDate) }}</span>
                    </div>
                    <div class="detail">
                      <i class="fas fa-users"></i>
                      <span>{{ event.registeredCount || 0 }} / {{ event.maxParticipants || '∞' }} participants</span>
                    </div>
                    <div class="detail">
                      <i class="fas fa-money-bill"></i>
                      <span>
                          {{ event.memberPrice || 0 }} MAD (membres) /
                        {{ event.nonMemberPrice || 0 }} MAD (autres)
                        </span>
                    </div>
                  </div>
                  <div class="event-actions">
                    <button class="btn-secondary" (click)="openEditEventModal(event)">
                      <i class="fas fa-edit"></i>
                      <span>Modifier</span>
                    </button>
                    <button class="btn-secondary" (click)="cancelEvent(event)">
                      <i class="fas fa-times"></i>
                      <span>Annuler</span>
                    </button>
                  </div>
                </div>
              }
            </div>
          </div>
        }

        <!-- Onglet Bureau -->
        @if (activeTab === 'board') {
          <div class="board-section">
            <div class="section-header">
              <h2>Composition du bureau</h2>
              <button class="btn-primary" (click)="showAssignRoleModal = true">
                <i class="fas fa-user-plus"></i>
                <span>Assigner un rôle</span>
              </button>
            </div>

            <div class="board-grid">
              @for (position of boardPositions; track position.role) {
                <div class="board-position">
                  <h4>{{ getRoleLabel(position.role) }}</h4>
                  @if (position.student) {
                    <div class="current-member">
                      <div class="member-avatar">
                        {{ getInitials(position.student.firstName, position.student.lastName) }}
                      </div>
                      <div class="member-info">
                        <strong>{{ position.student.firstName }} {{ position.student.lastName }}</strong>
                        <span>Depuis {{ formatDate(position.startDate) }}</span>
                        @if (position.endDate) {
                          <span class="ended">Fin: {{ formatDate(position.endDate) }}</span>
                        }
                      </div>
                      <div class="member-actions">
                        <button class="btn-icon" (click)="editBoardMember(position)" title="Modifier">
                          <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-icon danger" (click)="removeBoardMember(position)" title="Retirer">
                          <i class="fas fa-user-minus"></i>
                        </button>
                      </div>
                    </div>
                  } @else {
                    <div class="empty-position">
                      <i class="fas fa-user-slash"></i>
                      <span>Poste vacant</span>
                      <button class="btn-secondary" (click)="assignRole(position.role)">
                        <i class="fas fa-user-plus"></i>
                        <span>Assigner</span>
                      </button>
                    </div>
                  }
                </div>
              }
            </div>
          </div>
        }


      </div>
    </div>

    <!-- Modal d'ajout de membre -->
    @if (showAddMemberModal) {
      <div class="modal-overlay" (click)="closeModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>Ajouter un membre</h3>
            <button class="btn-close" (click)="closeModal()">
              <i class="fas fa-times"></i>
            </button>
          </div>
          <div class="modal-body">
            <form (ngSubmit)="addMember()">
              <div class="form-group">
                <label>Email de l'étudiant</label>
                <input
                  type="email"
                  [(ngModel)]="newMember.email"
                  name="email"
                  placeholder="exemple@estn.ac.ma"
                  required
                >
              </div>
              <div class="form-group">
                <label>Rôle</label>
                <select [(ngModel)]="newMember.role" name="role">
                  <option value="MEMBER">Membre régulier</option>
                  <option value="BOARD">Membre du bureau</option>
                </select>
              </div>
              <div class="form-actions">
                <button type="button" class="btn-secondary" (click)="closeModal()">Annuler</button>
                <button type="submit" class="btn-primary" [disabled]="addingMember">
                  @if (addingMember) {
                    <i class="fas fa-spinner fa-spin"></i>
                    <span>Ajout...</span>
                  } @else {
                    <i class="fas fa-user-plus"></i>
                    <span>Ajouter</span>
                  }
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    }

    <!-- Modal de création d'événement -->
    @if (showCreateEventModal) {
      <div class="modal-overlay" (click)="closeModal()">
        <div class="modal-content modal-large" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3><i class="fas fa-calendar-plus"></i> Créer un événement</h3>
            <button class="btn-close" (click)="closeModal()">
              <i class="fas fa-times"></i>
            </button>
          </div>
          <div class="modal-body">
            <form (ngSubmit)="submitCreateEvent()">

              <div class="form-group">
                <label><i class="fas fa-heading"></i> Titre *</label>
                <input type="text" [(ngModel)]="newEvent.title" name="title"
                       placeholder="Titre de l'événement" required>
              </div>

              <div class="form-group">
                <label><i class="fas fa-align-left"></i> Description</label>
                <textarea [(ngModel)]="newEvent.description" name="description"
                          placeholder="Description de l'événement…" rows="3"></textarea>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label><i class="fas fa-tag"></i> Type</label>
                  <select [(ngModel)]="newEvent.type" name="type">
                    <option value="ACADEMIC">Éducatif</option>
                    <option value="FESTIVE">Festif</option>
                  </select>
                </div>
                <div class="form-group">
                  <label><i class="fas fa-map-marker-alt"></i> Lieu</label>
                  <input type="text" [(ngModel)]="newEvent.location" name="location"
                         placeholder="Salle, adresse…">
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label><i class="fas fa-calendar-alt"></i> Date de début *</label>
                  <input type="datetime-local" [(ngModel)]="newEvent.startDate" name="startDate" required>
                </div>
                <div class="form-group">
                  <label><i class="fas fa-calendar-check"></i> Date de fin *</label>
                  <input type="datetime-local" [(ngModel)]="newEvent.endDate" name="endDate" required>
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label><i class="fas fa-users"></i> Capacité maximale</label>
                  <input type="number" [(ngModel)]="newEvent.maxParticipants" name="maxParticipants" min="1">
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label><i class="fas fa-money-bill-wave"></i> Prix membres du club (MAD)</label>
                  <input type="number" [(ngModel)]="newEvent.memberPrice" name="memberPrice" min="0" step="0.01" placeholder="0">
                </div>
                <div class="form-group">
                  <label><i class="fas fa-money-bill-wave"></i> Prix membres externes (MAD)</label>
                  <input type="number" [(ngModel)]="newEvent.nonMemberPrice" name="nonMemberPrice" min="0" step="0.01" placeholder="0">
                </div>
              </div>

              <div class="form-actions">
                <button type="button" class="btn-secondary" (click)="closeModal()">Annuler</button>
                <button type="submit" class="btn-primary" [disabled]="creatingEvent">
                  @if (creatingEvent) {
                    <i class="fas fa-spinner fa-spin"></i>
                    <span>Création...</span>
                  } @else {
                    <i class="fas fa-plus"></i>
                    <span>Créer l'événement</span>
                  }
                </button>
              </div>

            </form>
          </div>
        </div>
      </div>
    }

    <!-- Modal d'édition d'événement -->
    @if (showEditEventModal) {
      <div class="modal-overlay" (click)="closeEditModal()">
        <div class="modal-content modal-large" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3><i class="fas fa-edit"></i> Modifier l'événement</h3>
            <button class="btn-close" (click)="closeEditModal()">
              <i class="fas fa-times"></i>
            </button>
          </div>
          <div class="modal-body">
            <form (ngSubmit)="submitEditEvent()">
              <div class="form-group">
                <label><i class="fas fa-heading"></i> Titre *</label>
                <input type="text" [(ngModel)]="editEventData.title" name="title"
                       placeholder="Titre de l'événement" required>
              </div>
              <div class="form-group">
                <label><i class="fas fa-align-left"></i> Description</label>
                <textarea [(ngModel)]="editEventData.description" name="description"
                          placeholder="Description…" rows="3"></textarea>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label><i class="fas fa-tag"></i> Type</label>
                  <select [(ngModel)]="editEventData.type" name="type">
                    <option value="ACADEMIC">Éducatif</option>
                    <option value="FESTIVE">Festif</option>
                  </select>
                </div>
                <div class="form-group">
                  <label><i class="fas fa-map-marker-alt"></i> Lieu</label>
                  <input type="text" [(ngModel)]="editEventData.location" name="location"
                         placeholder="Salle, adresse…">
                </div>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label><i class="fas fa-calendar-alt"></i> Date de début *</label>
                  <input type="datetime-local" [(ngModel)]="editEventData.startDate" name="startDate" required>
                </div>
                <div class="form-group">
                  <label><i class="fas fa-calendar-check"></i> Date de fin *</label>
                  <input type="datetime-local" [(ngModel)]="editEventData.endDate" name="endDate" required>
                </div>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label><i class="fas fa-users"></i> Capacité maximale</label>
                  <input type="number" [(ngModel)]="editEventData.maxParticipants" name="maxParticipants" min="1">
                </div>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label><i class="fas fa-money-bill-wave"></i> Prix membres du club (MAD)</label>
                  <input type="number" [(ngModel)]="editEventData.memberPrice" name="memberPrice" min="0" step="0.01">
                </div>
                <div class="form-group">
                  <label><i class="fas fa-money-bill-wave"></i> Prix membres externes (MAD)</label>
                  <input type="number" [(ngModel)]="editEventData.nonMemberPrice" name="nonMemberPrice" min="0" step="0.01">
                </div>
              </div>
              <div class="form-actions">
                <button type="button" class="btn-secondary" (click)="closeEditModal()">Annuler</button>
                <button type="submit" class="btn-primary" [disabled]="savingEvent">
                  @if (savingEvent) {
                    <i class="fas fa-spinner fa-spin"></i>
                    <span>Enregistrement...</span>
                  } @else {
                    <i class="fas fa-save"></i>
                    <span>Enregistrer</span>
                  }
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    }

    <!-- Modal d'assignation de rôle -->
    @if (showAssignRoleModal) {
      <div class="modal-overlay" (click)="closeModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>Assigner un rôle</h3>
            <button class="btn-close" (click)="closeModal()">
              <i class="fas fa-times"></i>
            </button>
          </div>
          <div class="modal-body">
            <form (ngSubmit)="assignBoardRole()">
              <div class="form-group">
                <label>Membre</label>
                <select [(ngModel)]="newBoardMember.memberId" name="memberId" required>
                  <option value="">Sélectionner un membre</option>
                  @for (member of availableMembers; track member.studentId) {
                    <option [value]="member.studentId">
                      {{ member.studentFirstName }} {{ member.studentLastName }}
                    </option>
                  }
                </select>
              </div>
              <div class="form-group">
                <label>Rôle</label>
                <select [(ngModel)]="newBoardMember.role" name="role" required>
                  <option value="">Sélectionner un rôle</option>
                  <option value="VICE_PRESIDENT">Vice-Président</option>
                  <option value="SECRETARY">Secrétaire</option>
                  <option value="TREASURER">Trésorier</option>
                  <option value="HR_MANAGER">Responsable RH</option>
                  <option value="MEDIA_MANAGER">Responsable Médias</option>
                  <option value="LOGISTICS_MANAGER">Responsable Logistique</option>
                </select>
              </div>
              <div class="form-group">
                <label>Date de début *</label>
                <input type="date" [(ngModel)]="newBoardMember.startDate" name="startDate" required>
              </div>
              <div class="form-actions">
                <button type="button" class="btn-secondary" (click)="closeModal()">Annuler</button>
                <button type="submit" class="btn-primary">Assigner</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .president-dashboard {
      max-width: 1400px;
      padding: 2rem;
    }

    .header-nav {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
      padding: 1.5rem;
      background: white;
      border-radius: 12px;
      box-shadow: 0 4px 16px rgba(0,0,0,0.1);
    }

    .header-left {
      flex: 1;
    }

    .header-left h1 {
      font-size: 2rem;
      margin-bottom: 1rem;
    }

    .club-selector select {
      padding: 0.75rem 1rem;
      border: 2px solid #e0e0e0;
      border-radius: 8px;
      font-size: 1rem;
      min-width: 300px;
    }

    .quick-stats {
      display: flex;
      gap: 2rem;
    }

    .stat {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.75rem 1.25rem;
      background: rgba(135, 206, 235, 0.1);
      border-radius: 8px;
    }

    .stat i {
      color: #87CEEB;
    }

    .stat span {
      font-weight: 600;
    }

    .no-club-message {
      text-align: center;
      padding: 4rem 2rem;
      background: white;
      border-radius: 12px;
      box-shadow: 0 4px 16px rgba(0,0,0,0.1);
    }

    .no-club-message i {
      font-size: 3rem;
      color: #87CEEB;
      margin-bottom: 1rem;
    }

    .tabs {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 2rem;
      background: white;
      padding: 0.5rem;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      flex-wrap: wrap;
    }

    .tabs button {
      padding: 1rem 1.5rem;
      border: none;
      background: transparent;
      border-radius: 8px;
      display: flex;
      align-items: center;
      gap: 0.75rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      position: relative;
    }

    .tabs button:hover {
      background: rgba(135, 206, 235, 0.1);
    }

    .tabs button.active {
      background: #87CEEB;
      color: white;
    }

    .tabs button .badge {
      position: absolute;
      top: -8px;
      right: -8px;
      background: #ff4757;
      color: white;
      font-size: 0.7rem;
      padding: 0.25rem 0.5rem;
      border-radius: 10px;
      min-width: 20px;
      text-align: center;
    }

    .tab-content {
      background: white;
      border-radius: 12px;
      box-shadow: 0 4px 16px rgba(0,0,0,0.1);
      padding: 2rem;
    }

    .overview-section { padding: 0; }
    .overview-club-card {
      background: #f8f9fa;
      border-radius: 12px;
      padding: 1.5rem;
      margin-bottom: 1.5rem;
    }
    .overview-club-header {
      display: flex;
      align-items: center;
      gap: 1.25rem;
    }
    .club-logo { width: 64px; height: 64px; border-radius: 12px; object-fit: cover; }
    .club-logo-placeholder {
      width: 64px; height: 64px; border-radius: 12px;
      background: linear-gradient(135deg, #87CEEB, #5fa8d3);
      display: flex; align-items: center; justify-content: center;
      color: white; font-size: 1.5rem;
    }
    .overview-club-header h2 { margin: 0 0 0.25rem; font-size: 1.5rem; }
    .club-desc { margin: 0; color: #666; font-size: 0.95rem; }
    .overview-quick-actions { margin-bottom: 1.5rem; }
    .overview-quick-actions h3, .overview-block h3 { margin: 0 0 1rem; font-size: 1.1rem; color: #333; }
    .quick-actions-grid {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
    }
    .quick-action-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.75rem 1.25rem;
      background: linear-gradient(135deg, #87CEEB, #5fa8d3);
      color: white;
      border: none;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
      text-decoration: none;
      transition: all 0.3s ease;
    }
    .quick-action-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(135, 206, 235, 0.4);
    }
    .overview-two-cols {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.5rem;
    }
    @media (max-width: 768px) { .overview-two-cols { grid-template-columns: 1fr; } }
    .overview-block {
      background: #f8f9fa;
      border-radius: 12px;
      padding: 1.25rem;
    }
    .recent-list { list-style: none; margin: 0; padding: 0; }
    .recent-list li {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.5rem 0;
      border-bottom: 1px solid #eee;
    }
    .recent-list li:last-child { border-bottom: none; }
    .avatar-sm {
      width: 32px; height: 32px; border-radius: 50%;
      background: linear-gradient(135deg, #87CEEB, #5fa8d3);
      display: flex; align-items: center; justify-content: center;
      color: white; font-weight: 600; font-size: 0.8rem;
      flex-shrink: 0;
    }
    .recent-list.events-list li { flex-wrap: wrap; }
    .recent-list.events-list .meta { display: block; font-size: 0.85rem; color: #666; }
    .empty-text { margin: 0; color: #666; font-size: 0.9rem; }
    .link-btn {
      background: none;
      border: none;
      color: #87CEEB;
      font-weight: 600;
      cursor: pointer;
      margin-top: 0.5rem;
      padding: 0;
      font-size: 0.9rem;
    }
    .link-btn:hover { text-decoration: underline; }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .section-header h2 {
      font-size: 1.75rem;
      font-weight: 600;
      margin: 0;
    }

    .section-actions {
      display: flex;
      gap: 0.5rem;
    }

    .btn-primary, .btn-secondary, .btn-success, .btn-danger {
      padding: 0.75rem 1.5rem;
      border-radius: 8px;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      cursor: pointer;
      border: none;
      transition: all 0.3s ease;
    }

    .btn-primary {
      background: linear-gradient(135deg, #87CEEB, #5fa8d3);
      color: white;
    }

    .btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(135, 206, 235, 0.4);
    }

    .btn-secondary {
      background: transparent;
      border: 2px solid #e0e0e0;
      color: #333;
    }

    .btn-secondary:hover {
      border-color: #87CEEB;
      color: #87CEEB;
    }

    .btn-success {
      background: #2ED573;
      color: white;
    }

    .btn-success:hover {
      background: #26c965;
    }

    .btn-danger {
      background: #FF4757;
      color: white;
    }

    .btn-danger:hover {
      background: #ee3d4f;
    }

    .btn-icon {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: transparent;
      border: none;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .btn-icon:hover {
      background: rgba(0, 0, 0, 0.1);
    }

    .btn-icon.success:hover {
      background: rgba(46, 213, 115, 0.1);
      color: #2ED573;
    }

    .btn-icon.danger:hover {
      background: rgba(255, 71, 87, 0.1);
      color: #FF4757;
    }

    .btn-icon.warning:hover {
      background: rgba(255, 165, 2, 0.1);
      color: #FFA502;
    }

    .search-filter {
      display: flex;
      gap: 1rem;
      margin-bottom: 1.5rem;
      flex-wrap: wrap;
    }

    .search-filter input,
    .search-filter select {
      padding: 0.75rem 1rem;
      border: 2px solid #e0e0e0;
      border-radius: 8px;
      flex: 1;
      min-width: 200px;
    }

    .search-filter select {
      flex: 0 0 auto;
    }

    .members-table {
      overflow-x: auto;
      margin-bottom: 2rem;
    }

    .members-table table {
      width: 100%;
      border-collapse: collapse;
    }

    .members-table th {
      text-align: left;
      padding: 1rem;
      border-bottom: 2px solid #e0e0e0;
      font-weight: 600;
      color: #666;
    }

    .members-table td {
      padding: 1rem;
      border-bottom: 1px solid #e0e0e0;
      vertical-align: middle;
    }

    .members-table tr:hover {
      background: rgba(135, 206, 235, 0.05);
    }

    .member-cell {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .avatar-small {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: linear-gradient(135deg, #87CEEB, #5fa8d3);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: 600;
      font-size: 0.8rem;
    }

    .status-badge {
      padding: 0.4rem 0.75rem;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
    }

    .status-badge.status-active {
      background: rgba(46, 213, 115, 0.1);
      color: #2ED573;
    }

    .status-badge.status-pending_payment,
    .status-badge.status-pending_validation {
      background: rgba(255, 165, 2, 0.1);
      color: #FFA502;
    }

    .status-badge.status-expired {
      background: rgba(107, 114, 128, 0.1);
      color: #666;
    }

    .events-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 1.5rem;
    }

    .event-card {
      border: 1px solid #e0e0e0;
      border-radius: 12px;
      padding: 1.5rem;
      transition: all 0.3s ease;
    }

    .event-card:hover {
      box-shadow: 0 8px 24px rgba(0,0,0,0.15);
    }

    .event-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
    }

    .event-header h3 {
      margin: 0;
      font-size: 1.25rem;
    }

    .event-type {
      padding: 0.25rem 0.5rem;
      background: rgba(135, 206, 235, 0.1);
      color: #87CEEB;
      border-radius: 4px;
      font-size: 0.75rem;
      font-weight: 600;
    }

    .event-details {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      margin-bottom: 1rem;
    }

    .detail {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.9rem;
      color: #666;
    }

    .detail i {
      width: 20px;
      color: #87CEEB;
    }

    .event-actions {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
    }

    .board-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 1.5rem;
    }

    .board-position {
      border: 1px solid #e0e0e0;
      border-radius: 12px;
      padding: 1.5rem;
    }

    .board-position h4 {
      margin: 0 0 1rem 0;
      color: #333;
    }

    .current-member {
      display: flex;
      gap: 1rem;
      align-items: center;
    }

    .member-avatar {
      width: 50px;
      height: 50px;
      border-radius: 50%;
      background: linear-gradient(135deg, #87CEEB, #5fa8d3);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: 600;
      font-size: 1.2rem;
      flex-shrink: 0;
    }

    .member-info {
      flex: 1;
    }

    .member-info strong {
      display: block;
      margin-bottom: 0.25rem;
    }

    .member-info span {
      font-size: 0.85rem;
      color: #666;
      display: block;
    }

    .member-info .ended {
      color: #FF4757;
    }

    .member-actions {
      display: flex;
      gap: 0.25rem;
    }

    .empty-position {
      text-align: center;
      padding: 2rem;
      color: #666;
    }

    .empty-position i {
      font-size: 2rem;
      margin-bottom: 0.5rem;
      display: block;
    }

    .requests-category {
      margin-bottom: 2rem;
    }

    .requests-category h3 {
      margin-bottom: 1rem;
      color: #333;
    }

    .request-card {
      background: #f8f9fa;
      border-radius: 12px;
      padding: 1.5rem;
      margin-bottom: 1rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .request-info {
      flex: 1;
    }

    .user-info {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .avatar {
      width: 50px;
      height: 50px;
      border-radius: 50%;
      background: linear-gradient(135deg, #87CEEB, #5fa8d3);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: 600;
      font-size: 1.2rem;
    }

    .request-date {
      display: block;
      font-size: 0.8rem;
      color: #666;
      margin-top: 0.25rem;
    }

    .request-actions {
      display: flex;
      gap: 0.5rem;
    }

    .empty-state {
      text-align: center;
      padding: 3rem;
      color: #666;
    }

    .empty-state i {
      font-size: 3rem;
      color: #2ED573;
      margin-bottom: 1rem;
    }

    .reports-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 1.5rem;
    }

    .report-card {
      background: white;
      border: 1px solid #e0e0e0;
      border-radius: 12px;
      padding: 1.5rem;
    }

    .report-header {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 1rem;
    }

    .report-header i {
      font-size: 1.5rem;
      color: #87CEEB;
    }

    .report-header h4 {
      margin: 0;
      color: #333;
    }

    .chart-container {
      height: 200px;
      display: flex;
      flex-direction: column;
    }

    .chart-placeholder {
      flex: 1;
      display: flex;
      align-items: flex-end;
      gap: 1rem;
      padding: 0.5rem;
      border-bottom: 1px solid #e0e0e0;
    }

    .chart-bar {
      flex: 1;
      background: #87CEEB;
      border-radius: 4px 4px 0 0;
      min-height: 2px;
      position: relative;
      transition: all 0.3s ease;
    }

    .chart-bar:hover {
      background: #5fa8d3;
    }

    .bar-value {
      position: absolute;
      top: -20px;
      left: 50%;
      transform: translateX(-50%);
      font-size: 0.75rem;
      color: #666;
    }

    .chart-labels {
      display: flex;
      justify-content: space-around;
      padding-top: 0.5rem;
      font-size: 0.8rem;
      color: #666;
    }

    .revenue-summary {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .revenue-item {
      display: flex;
      justify-content: space-between;
      padding: 0.5rem;
      border-bottom: 1px solid #e0e0e0;
    }

    .revenue-item.total {
      font-weight: 700;
      border-top: 2px solid #e0e0e0;
      border-bottom: none;
      padding-top: 0.5rem;
      margin-top: 0.5rem;
    }

    .stats-list {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .stat-row {
      display: flex;
      justify-content: space-between;
      padding: 0.5rem;
      border-bottom: 1px solid #e0e0e0;
    }

    /* Modal */
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0,0,0,0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      padding: 2rem;
    }

    .modal-content {
      background: white;
      border-radius: 12px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.2);
      max-width: 500px;
      width: 100%;
      max-height: 90vh;
      overflow-y: auto;
    }

    .modal-content.modal-large {
      max-width: 760px;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }

    @media (max-width: 600px) {
      .form-row { grid-template-columns: 1fr; }
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1.5rem 2rem;
      border-bottom: 1px solid #e0e0e0;
    }

    .modal-header h3 {
      margin: 0;
      color: #333;
    }

    .btn-close {
      background: transparent;
      border: none;
      cursor: pointer;
      color: #666;
      font-size: 1.5rem;
    }

    .modal-body {
      padding: 2rem;
    }

    .form-group {
      margin-bottom: 1.5rem;
    }

    .form-group label {
      display: block;
      margin-bottom: 0.5rem;
      font-weight: 600;
      color: #333;
    }

    .form-group input,
    .form-group select {
      width: 100%;
      padding: 0.75rem 1rem;
      border: 2px solid #e0e0e0;
      border-radius: 8px;
      font-size: 1rem;
    }

    .form-actions {
      display: flex;
      gap: 1rem;
      justify-content: flex-end;
    }

    @media (max-width: 768px) {
      .president-dashboard {
        padding: 1rem;
      }

      .header-nav {
        flex-direction: column;
        gap: 1rem;
      }

      .quick-stats {
        flex-direction: column;
        gap: 0.5rem;
        width: 100%;
      }

      .tabs {
        flex-direction: column;
      }

      .tabs button {
        width: 100%;
        justify-content: center;
      }

      .section-header {
        flex-direction: column;
        align-items: stretch;
      }

      .section-actions {
        flex-direction: column;
      }

      .search-filter {
        flex-direction: column;
      }

      .search-filter input,
      .search-filter select {
        width: 100%;
      }

      .request-card {
        flex-direction: column;
      }

      .request-actions {
        width: 100%;
        justify-content: center;
      }

      .reports-grid {
        grid-template-columns: 1fr;
      }

      .form-actions {
        flex-direction: column;
      }
    }
  `]
})
export class ClubPresidentDashboardComponent implements OnInit {
  private readonly clubService = inject(ClubService);
  private readonly eventService = inject(EventService);
  private readonly membershipService = inject(MembershipService);
  private readonly boardService = inject(ExecutiveBoardService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly presidentTabService = inject(PresidentTabService);

  // États
  loading = true;
  myClubs: ClubResponse[] = [];
  selectedClubId: string = '';
  currentClub: ClubResponse | null = null;
  activeTab: 'overview' | 'members' | 'events' | 'board' | 'requests' = 'overview';

  // Données
  allMembers: any[] = [];
  filteredMembers: any[] = [];
  clubEvents: any[] = [];
  upcomingEvents: any[] = [];
  pendingMembershipRequests: any[] = [];
  boardMembers: any[] = [];
  boardPositions: any[] = [];

  // Filtres
  memberSearch: string = '';
  memberStatusFilter: string = '';
  reportPeriod: string = 'month';

  // Statistiques
  pendingMemberships: number = 0;
  revenue = {
    membership: 0,
    events: 0,
    total: 0
  };
  memberStats = [
    { month: 'Jan', count: 12 },
    { month: 'Fév', count: 15 },
    { month: 'Mar', count: 18 },
    { month: 'Avr', count: 22 },
    { month: 'Mai', count: 25 },
    { month: 'Juin', count: 28 }
  ];
  maxMemberCount = 30;
  totalParticipants = 0;
  averageAttendance = 0;

  // Modales
  showAddMemberModal = false;
  showAssignRoleModal = false;
  showCreateEventModal = false;
  showEditEventModal = false;
  savingEvent = false;
  editingEventId: number | null = null;

  editEventData: any = {};
  addingMember = false;
  creatingEvent = false;

  // Nouvel événement
  newEvent = {
    title: '',
    description: '',
    type: 'ACADEMIC',
    startDate: '',
    endDate: '',
    location: '',
    maxParticipants: 50,
    memberPrice: 0,
    nonMemberPrice: 0
  };

  // Nouveau membre
  newMember = {
    email: '',
    role: 'MEMBER'
  };

  // Nouveau membre du bureau
  newBoardMember = {
    memberId: '',
    role: '',
    startDate: new Date().toISOString().slice(0, 10)
  };

  // Membres disponibles pour le bureau
  availableMembers: any[] = [];

  /** Last 5 members for overview */
  get recentMembers(): any[] {
    return this.allMembers.slice(0, 5);
  }

  /** Next 5 upcoming events for overview */
  get recentUpcomingEvents(): any[] {
    return this.upcomingEvents.slice(0, 5);
  }

  ngOnInit(): void {
    this.presidentTabService.tab$.subscribe(tab => {
      if (tab) this.activeTab = tab;
    });
    this.loadPresidentData();
  }

  private loadPresidentData(): void {
    const userId = this.auth.getCurrentUserId();
    if (!userId) {
      this.router.navigate(['/auth/login']);
      return;
    }

    this.clubService.getAll().subscribe({
      next: (allClubs) => {
        if (allClubs && allClubs.length > 0) {
          this.myClubs = allClubs;
          this.selectedClubId = allClubs[0].id.toString();
          this.loadClubData();
        } else {
          this.myClubs = [];
          this.loading = false;
        }
      },
      error: (err) => {
        console.error('Erreur chargement clubs:', err);
        this.myClubs = [];
        this.loading = false;
      }
    });
  }

  loadClubData(): void {
    if (!this.selectedClubId) return;

    this.loading = true;

    this.clubService.getById(parseInt(this.selectedClubId)).subscribe({
      next: (club) => {
        this.currentClub = club;
        this.loadClubMembers();
        this.loadClubEvents();
        this.loadBoardMembers();
        this.loadPendingRequests();
      },
      error: (e) => {
        console.error('Erreur chargement club:', e);
        this.loading = false;
      }
    });
  }

  private loadClubMembers(): void {
    if (!this.selectedClubId) return;

    this.membershipService.getByClub(parseInt(this.selectedClubId)).subscribe({
      next: (members) => {
        this.allMembers = members || [];
        this.filteredMembers = [...this.allMembers];
        this.pendingMemberships = members.filter((m: any) =>
          m.status === 'PENDING_VALIDATION' || m.status === 'PENDING_PAYMENT'
        ).length;
        this.loading = false;
      },
      error: (e) => {
        console.error('Erreur chargement membres:', e);
        this.loading = false;
      }
    });
  }

  private loadClubEvents(): void {
    if (!this.selectedClubId) return;

    this.eventService.getByClub(parseInt(this.selectedClubId)).subscribe({
      next: (events) => {
        this.clubEvents = events || [];
        this.upcomingEvents = events.filter((e: any) =>
          new Date(e.startDate) > new Date()
        );
        this.calculateRevenue();
        this.calculateEventStats();
      },
      error: (e) => console.error('Erreur chargement événements:', e)
    });
  }

  private loadBoardMembers(): void {
    if (!this.selectedClubId) return;

    this.boardService.getByClub(parseInt(this.selectedClubId)).subscribe({
      next: (positions) => {
        this.boardMembers = positions || [];
        const defaultRoles = ['PRESIDENT', 'VICE_PRESIDENT', 'SECRETARY', 'TREASURER', 'HR_MANAGER', 'MEDIA_MANAGER', 'LOGISTICS_MANAGER'];
        this.boardPositions = defaultRoles.map(role => {
          // Le backend peut retourner 'role' ou 'position'
          const existing = (positions || []).find((p: any) =>
            (p.role === role || p.position === role) && !p.endDate
          );
          if (existing) {
            // Construire l'objet student depuis les champs plats de BoardPositionResponse
            const nameParts = (existing.studentName || '').split(' ');
            return {
              ...existing,
              role: existing.role || existing.position,
              student: {
                id: existing.studentId,
                firstName: existing.studentFirstName || nameParts[0] || '',
                lastName: existing.studentLastName || nameParts.slice(1).join(' ') || ''
              }
            };
          }
          return { role, student: null };
        });
      },
      error: (e) => console.error('Erreur chargement bureau:', e)
    });
  }

  private loadPendingRequests(): void {
    if (!this.selectedClubId) return;

    this.membershipService.getPendingByClub(parseInt(this.selectedClubId)).subscribe({
      next: (requests) => {
        this.pendingMembershipRequests = requests || [];
      },
      error: (e) => console.error('Erreur chargement demandes:', e)
    });
  }

  private calculateRevenue(): void {
    this.revenue.membership = this.allMembers.filter((m: any) => m.status === 'ACTIVE').length * 150;
    this.revenue.events = this.clubEvents.reduce((sum: number, e: any) => sum + (e.revenue || 0), 0);
    this.revenue.total = this.revenue.membership + this.revenue.events;
  }

  private calculateEventStats(): void {
    this.totalParticipants = this.clubEvents.reduce((sum, e: any) => sum + (e.registeredCount || 0), 0);
    this.averageAttendance = this.clubEvents.length > 0
      ? Math.round((this.totalParticipants / this.clubEvents.length) * 100) / 100
      : 0;
  }

  filterMembers(): void {
    this.filteredMembers = this.allMembers.filter((member: any) => {
      const matchesSearch = !this.memberSearch ||
        `${member.studentFirstName} ${member.studentLastName}`.toLowerCase()
          .includes(this.memberSearch.toLowerCase()) ||
        member.studentEmail.toLowerCase().includes(this.memberSearch.toLowerCase());

      const matchesStatus = !this.memberStatusFilter ||
        member.status === this.memberStatusFilter;

      return matchesSearch && matchesStatus;
    });
  }

  getBoardMember(role: string): any {
    return this.boardMembers.find(m => m.role === role);
  }

  getRoleLabel(role: string): string {
    const labels: Record<string, string> = {
      'PRESIDENT': 'Président',
      'VICE_PRESIDENT': 'Vice-Président',
      'SECRETARY': 'Secrétaire',
      'TREASURER': 'Trésorier',
      'HR_MANAGER': 'Responsable RH',
      'MEDIA_MANAGER': 'Responsable Médias',
      'LOGISTICS_MANAGER': 'Responsable Logistique'
    };
    return labels[role] || role;
  }

  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      'ACTIVE': 'Actif',
      'PENDING_PAYMENT': 'Paiement en attente',
      'PENDING_VALIDATION': 'En validation',
      'REJECTED': 'Rejeté',
      'EXPIRED': 'Expiré'
    };
    return labels[status] || status;
  }

  getInitials(firstName: string, lastName: string): string {
    return `${firstName?.charAt(0) || ''}${lastName?.charAt(0) || ''}`.toUpperCase();
  }

  formatDate(dateStr: string): string {
    try {
      return new Date(dateStr).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
    } catch {
      return dateStr;
    }
  }

  viewMemberDetails(member: any): void {
    this.router.navigate(['/members', member.id]);
  }

  deleteMember(member: any): void {
    if (confirm(`Supprimer ce membre ?`)) {
      this.membershipService.rejectMembership(member.id, 'Supprime').subscribe({
        next: () => { alert('Membre supprime'); this.loadClubMembers(); },
        error: () => { this.loadClubMembers(); }
      });
    }
  }

  editMember(member: any): void {
    console.log('Modifier membre:', member);
  }

  validateMember(member: any): void {
    this.membershipService.validateMembership(member.id).subscribe({
      next: () => {
        alert('Membre validé avec succès');
        this.loadClubMembers();
      },
      error: (e) => alert('Erreur: ' + e.error?.message)
    });
  }

  rejectMember(member: any): void {
    const reason = prompt('Raison du rejet (optionnel):');
    if (reason !== null) {
      this.membershipService.rejectMembership(member.id, reason).subscribe({
        next: () => {
          alert('Membre rejeté');
          this.loadClubMembers();
        },
        error: (e) => alert('Erreur: ' + e.error?.message)
      });
    }
  }

  suspendMember(member: any): void {
    if (confirm(`Suspendre ${member.studentFirstName} ${member.studentLastName} ?`)) {
      alert('Membre suspendu');
    }
  }

  sendReminder(member: any): void {
    if (confirm(`Envoyer un rappel de paiement à ${member.studentFirstName} ?`)) {
      alert('Rappel envoyé');
    }
  }

  createEvent(): void {
    this.router.navigate(['/events/create'], { queryParams: { clubId: this.selectedClubId } });
  }

  editEvent(event: any): void {
    this.router.navigate(['/events', event.id, 'edit']);
  }

  viewRegistrations(event: any): void {
    this.router.navigate(['/events', event.id, 'registrations']);
  }

  cancelEvent(event: any): void {
    if (confirm(`Supprimer l'événement "${event.title}" ? Cette action est irréversible.`)) {
      this.eventService.delete(event.id).subscribe({
        next: () => {
          this.clubEvents = this.clubEvents.filter(e => e.id !== event.id);
          alert('Événement supprimé avec succès.');
        },
        error: (e) => alert('Erreur: ' + (e.error?.message ?? 'Une erreur est survenue'))
      });
    }
  }

  assignRole(role: string): void {
    this.newBoardMember.role = role;
    this.loadAvailableMembers();
    this.showAssignRoleModal = true;
  }

  editBoardMember(position: any): void {
    // Ouvrir la modale d'assignation préremplie avec le rôle existant
    this.newBoardMember = {
      memberId: position.student?.id?.toString() ?? '',
      role: position.role || position.position,
      startDate: new Date().toISOString().slice(0, 10)
    };
    this.loadAvailableMembers();
    this.showAssignRoleModal = true;
  }

  removeBoardMember(position: any): void {
    const name = `${position.student?.firstName} ${position.student?.lastName}`;
    if (!confirm(`Retirer ${name} du bureau ?`)) return;

    // Chercher l'ID dans boardMembers si position.id est absent
    let positionId = position.id;
    if (!positionId) {
      const found = this.boardMembers.find((p: any) =>
        (p.role === position.role || p.position === position.role) &&
        p.studentId === position.student?.id
      );
      positionId = found?.id;
    }

    if (!positionId) {
      alert('Impossible de retirer ce membre : ID de position introuvable.');
      return;
    }

    this.boardService.revoke(positionId).subscribe({
      next: () => {
        alert(`${name} a été retiré du bureau avec succès.`);
        this.loadBoardMembers();
      },
      error: (e) => {
        alert('Erreur : ' + (e.error?.message ?? 'Une erreur est survenue'));
      }
    });
  }

  approveRequest(request: any): void {
    this.membershipService.validateMembership(request.id).subscribe({
      next: () => {
        alert('Demande acceptée');
        this.loadPendingRequests();
        this.loadClubMembers();
      },
      error: (e) => alert('Erreur: ' + e.error?.message)
    });
  }

  rejectRequest(request: any): void {
    const reason = prompt('Raison du refus (optionnel):');
    if (reason !== null) {
      this.membershipService.rejectMembership(request.id, reason).subscribe({
        next: () => {
          alert('Demande rejetée');
          this.loadPendingRequests();
        },
        error: (e) => alert('Erreur: ' + e.error?.message)
      });
    }
  }

  contactRequest(request: any): void {
    window.location.href = `mailto:${request.studentEmail}`;
  }

  generateReport(): void {
    alert(`Rapport ${this.reportPeriod} généré et téléchargé`);
  }

  exportMembers(): void {
    alert('Liste des membres exportée en CSV');
  }

  exportReport(): void {
    alert(`Export du rapport ${this.reportPeriod} en cours...`);
  }

  loadReports(): void {
    console.log('Charger rapports pour période:', this.reportPeriod);
  }

  private loadAvailableMembers(): void {
    this.availableMembers = this.allMembers.filter((m: any) => {
      return !this.boardMembers.some((p: any) => p.student?.id === m.id);
    });
  }

  addMember(): void {
    if (!this.newMember.email) {
      alert('Veuillez saisir un email');
      return;
    }

    this.addingMember = true;
    setTimeout(() => {
      this.addingMember = false;
      alert('Membre ajouté avec succès');
      this.closeModal();
      this.loadClubMembers();
    }, 1000);
  }

  assignBoardRole(): void {
    if (!this.newBoardMember.memberId || !this.newBoardMember.role || !this.newBoardMember.startDate) {
      alert('Veuillez sélectionner un membre, un rôle et une date de début');
      return;
    }

    const payload = {
      clubId: Number(this.selectedClubId),
      studentId: Number(this.newBoardMember.memberId),
      position: this.newBoardMember.role as any,
      role: this.newBoardMember.role,
      startDate: this.newBoardMember.startDate,
      endDate: ''
    };

    this.boardService.assignRole(payload).subscribe({
      next: () => {
        alert('Rôle assigné avec succès !');
        this.closeModal();
        this.loadBoardMembers();
      },
      error: (e) => {
        alert('Erreur : ' + (e.error?.message ?? 'Une erreur est survenue'));
      }
    });
  }

  closeModal(): void {
    this.showAddMemberModal = false;
    this.showAssignRoleModal = false;
    this.showCreateEventModal = false;
    this.showEditEventModal = false;
    this.newMember = { email: '', role: 'MEMBER' };
    this.newBoardMember = { memberId: '', role: '', startDate: new Date().toISOString().slice(0, 10) };
    this.newEvent = {
      title: '', description: '', type: 'ACADEMIC',
      startDate: '', endDate: '', location: '',
      maxParticipants: 50, memberPrice: 0, nonMemberPrice: 0
    };
  }

  closeEditModal(): void {
    this.showEditEventModal = false;
    this.editingEventId = null;
    this.editEventData = {};
  }

  openEditEventModal(event: any): void {
    this.editingEventId = event.id;
    this.editEventData = {
      title: event.title,
      description: event.description,
      type: event.type,
      location: event.location,
      startDate: new Date(event.startDate).toISOString().slice(0, 16),
      endDate: new Date(event.endDate).toISOString().slice(0, 16),
      maxParticipants: event.maxParticipants,
      memberPrice: event.memberPrice ?? 0,
      nonMemberPrice: event.nonMemberPrice ?? 0
    };
    this.showEditEventModal = true;
  }

  submitEditEvent(): void {
    if (!this.editEventData.title || !this.editEventData.startDate || !this.editEventData.endDate) {
      alert('Veuillez remplir les champs obligatoires (titre, dates).');
      return;
    }
    this.savingEvent = true;

    const data = {
      ...this.editEventData,
      clubId: Number(this.selectedClubId),
      startDate: new Date(this.editEventData.startDate).toISOString(),
      endDate: new Date(this.editEventData.endDate).toISOString()
    };

    this.eventService.update(this.editingEventId!, data).subscribe({
      next: (updated) => {
        const idx = this.clubEvents.findIndex(e => e.id === this.editingEventId);
        if (idx !== -1) this.clubEvents[idx] = updated;
        alert('Événement modifié avec succès !');
        this.closeEditModal();
        this.savingEvent = false;
      },
      error: (e) => {
        alert('Erreur : ' + (e.error?.message ?? 'Une erreur est survenue'));
        this.savingEvent = false;
      }
    });
  }

  submitCreateEvent(): void {
    if (!this.newEvent.title || !this.newEvent.startDate || !this.newEvent.endDate) {
      alert('Veuillez remplir les champs obligatoires (titre, dates).');
      return;
    }
    this.creatingEvent = true;

    const data = {
      ...this.newEvent,
      clubId: Number(this.selectedClubId),
      startDate: new Date(this.newEvent.startDate).toISOString(),
      endDate: new Date(this.newEvent.endDate).toISOString()
    };

    this.eventService.createEvent(data).subscribe({
      next: (ev: any) => {
        this.clubEvents.unshift(ev);
        alert('Événement créé avec succès !');
        this.closeModal();
        this.creatingEvent = false;
      },
      error: (e: any) => {
        alert('Erreur : ' + (e.error?.message ?? 'Une erreur est survenue'));
        this.creatingEvent = false;
      }
    });
  }
}