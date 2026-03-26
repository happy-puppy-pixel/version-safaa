import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ClubService, ClubResponse } from '../../core/services/club.service';
import { EventService, EventResponse } from '../../core/services/event.service';
import { PaymentService } from '../../core/services/payment.service';
import { MembershipService, MembershipResponse } from '../../core/services/membership.service';
import { ExecutiveBoardService, BoardPositionResponse, BoardPositionRequest } from '../../core/services/executive-board.service';
import { UserResponse } from '../../core/services/user.service';

interface StatCard {
  title: string;
  value: number | string;
  icon: string;
  color: string;
  gradient: string;
}

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="dashboard">
      <div class="dashboard-header">
        <h1>Dashboard Administrateur</h1>
        <p class="subtitle">Bienvenue dans votre espace d'administration</p>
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
          <a routerLink="/admin/clubs" class="action-card">
            <i class="fas fa-building"></i>
            <span>Gérer les clubs</span>
            <i class="fas fa-arrow-right"></i>
          </a>
          <a routerLink="/admin/proposals" class="action-card">
            <i class="fas fa-file-alt"></i>
            <span>Propositions de clubs</span>
            <i class="fas fa-arrow-right"></i>
          </a>
          <a routerLink="/admin/members" class="action-card">
            <i class="fas fa-user-friends"></i>
            <span>Gérer les membres</span>
            <i class="fas fa-arrow-right"></i>
          </a>
          <a routerLink="/admin/roles" class="action-card">
            <i class="fas fa-tags"></i>
            <span>Gérer les rôles</span>
            <i class="fas fa-arrow-right"></i>
          </a>
        </div>
      </div>

      <!-- Section de gestion des membres -->
      <div class="members-section">
        <h2>Gestion des membres dans les clubs</h2>

        <div class="filters-section">
          <div class="search-filter">
            <input
              type="text"
              placeholder="Rechercher un membre..."
              [(ngModel)]="memberSearch"
              (input)="filterMembers()"
            />
            <select [(ngModel)]="selectedClubFilter" (change)="filterMembers()">
              <option value="">Tous les clubs</option>
              @for (club of clubs; track club.id) {
                <option [value]="club.id">{{ club.name }}</option>
              }
            </select>
            <select [(ngModel)]="selectedRoleFilter" (change)="filterMembers()">
              <option value="">Tous les rôles</option>
              <option value="PRESIDENT">Président</option>
              <option value="HR_MANAGER">Responsable RH</option>
              <option value="FINANCE_MANAGER">Responsable Finances</option>
              <option value="MEDIA_MANAGER">Responsable Médias</option>
              <option value="MEMBER">Membre simple</option>
            </select>
          </div>
          <button class="btn-primary" (click)="openAddMemberModal()">
            <i class="fas fa-user-plus"></i>
            <span>Assigner un rôle</span>
          </button>
        </div>

        <div class="members-table">
          <table>
            <thead>
            <tr>
              <th>Membre</th>
              <th>Email</th>
              <th>Club</th>
              <th>Rôle</th>
              <th>Statut</th>
              <th>Date d'adhésion</th>
              <th>Actions</th>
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
                  <td>{{ getClubName(member.clubId) }}</td>
                  <td>
                    <span class="role-badge" [class]="getRoleClass(member.role)">
                      {{ getRoleLabel(member.role) }}
                    </span>
                  </td>
                  <td>
                    <span class="status-badge" [class]="'status-' + member.status.toLowerCase()">
                      {{ getStatusLabel(member.status) }}
                    </span>
                  </td>
                  <td>{{ formatDate(member.startDate) }}</td>
                  <td>
                    <div class="action-buttons">
                      <button class="btn-icon" (click)="editMember(member)" title="Modifier">
                        <i class="fas fa-edit"></i>
                      </button>
                      <button class="btn-icon" (click)="changeRole(member)" title="Changer rôle">
                        <i class="fas fa-exchange-alt"></i>
                      </button>
                      <button class="btn-icon danger" (click)="removeMember(member)" title="Retirer">
                        <i class="fas fa-user-minus"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>

        @if (filteredMembers.length === 0) {
          <div class="empty-state">
            <i class="fas fa-user-friends"></i>
            <p>Aucun membre trouvé</p>
          </div>
        }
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


      <!-- Modal d'assignation de rôle -->
      @if (showAssignRoleModal) {
        <div class="modal-overlay" (click)="closeModal()">
          <div class="modal-content" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <h3>Assigner un rôle à un étudiant</h3>
              <button class="btn-close" (click)="closeModal()">
                <i class="fas fa-times"></i>
              </button>
            </div>
            <div class="modal-body">
              @if (debugStudents.length > 0) {
                <div class="debug-info">
                  <strong>{{ debugStudents.length }} étudiants chargés</strong>
                </div>
              }

              <form (ngSubmit)="assignRole()">
                <div class="form-group">
                  <label>Étudiant *</label>
                  <select [(ngModel)]="selectedStudentId" name="studentId" required (change)="checkExistingMembership()">
                    <option value="">Sélectionner un étudiant</option>
                    @for (student of availableStudents; track student.id) {
                      <option [value]="student.id">
                        {{ student.firstName }} {{ student.lastName }} ({{ student.email }})
                      </option>
                    }
                  </select>
                  @if (availableStudents.length === 0) {
                    <small class="warning-text">
                      <i class="fas fa-exclamation-triangle"></i>
                      Aucun étudiant disponible. Vérifiez que l'API /users fonctionne.
                    </small>
                  }
                </div>

                <div class="form-group">
                  <label>Club *</label>
                  <select [(ngModel)]="selectedClubId" name="clubId" required (change)="checkExistingMembership()">
                    <option value="">Sélectionner un club</option>
                    @for (club of clubs; track club.id) {
                      <option [value]="club.id">{{ club.name }}</option>
                    }
                  </select>
                  @if (clubs.length === 0) {
                    <small class="warning-text">
                      <i class="fas fa-exclamation-triangle"></i>
                      Aucun club disponible.
                    </small>
                  }
                </div>

                <div class="form-group">
                  <label>Rôle *</label>
                  <select [(ngModel)]="selectedRole" name="role" required>
                    <option value="">Sélectionner un rôle</option>
                    <option value="MEMBER">Membre simple</option>
                    <option value="PRESIDENT">Président</option>
                    <option value="HR_MANAGER">Responsable RH</option>
                    <option value="FINANCE_MANAGER">Responsable Finances</option>
                    <option value="MEDIA_MANAGER">Responsable Médias</option>
                  </select>
                </div>

                @if (existingMembership) {
                  <div class="warning-message">
                    <i class="fas fa-exclamation-triangle"></i>
                    <span>Cet étudiant est déjà membre de ce club avec le rôle "{{ getRoleLabel(existingMembership.role) }}"</span>
                  </div>
                }

                @if (assignError) {
                  <div class="error-message">
                    <i class="fas fa-exclamation-circle"></i>
                    <span>{{ assignError }}</span>
                  </div>
                }

                <div class="form-actions">
                  <button type="button" class="btn-secondary" (click)="closeModal()">Annuler</button>
                  <button
                    type="submit"
                    class="btn-primary"
                    [disabled]="assigning || !selectedStudentId || !selectedClubId || !selectedRole"
                  >
                    @if (assigning) {
                      <i class="fas fa-spinner fa-spin"></i>
                      <span>Assignation...</span>
                    } @else {
                      <i class="fas fa-check"></i>
                      <span>Assigner le rôle</span>
                    }
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      }

      <!-- Modal de changement de rôle -->
      @if (showChangeRoleModal && selectedMember) {
        <div class="modal-overlay" (click)="closeModal()">
          <div class="modal-content" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <h3>Changer le rôle de {{ selectedMember.studentFirstName }} {{ selectedMember.studentLastName }}</h3>
              <button class="btn-close" (click)="closeModal()">
                <i class="fas fa-times"></i>
              </button>
            </div>
            <div class="modal-body">
              <form (ngSubmit)="updateMemberRole()">
                <div class="form-group">
                  <label>Club</label>
                  <input type="text" [value]="getClubName(selectedMember.clubId)" disabled class="form-control">
                </div>
                <div class="form-group">
                  <label>Nouveau rôle</label>
                  <select [(ngModel)]="selectedRole" name="role" required>
                    <option value="MEMBER">Membre simple</option>
                    <option value="PRESIDENT">Président</option>
                    <option value="HR_MANAGER">Responsable RH</option>
                    <option value="FINANCE_MANAGER">Responsable Finances</option>
                    <option value="MEDIA_MANAGER">Responsable Médias</option>
                  </select>
                </div>
                <div class="form-actions">
                  <button type="button" class="btn-secondary" (click)="closeModal()">Annuler</button>
                  <button type="submit" class="btn-primary">Mettre à jour</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      }</div>
  `,
  styles: [`
    .dashboard {
      max-width: 1200px;
      width: 100%;
      margin: 0 auto;
      padding: 2rem 3rem;
      background: transparent;
    }

    .dashboard-header {
      text-align: center;
      margin-bottom: 3rem;

      h1 {
        font-size: 3rem;
        font-weight: 800;
        color: var(--text);
        margin-bottom: 1rem;
        background: linear-gradient(135deg, var(--primary), var(--primary-dark));
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
      }

      .subtitle {
        color: var(--text-light);
        font-size: 1.2rem;
        font-weight: 400;
        opacity: 0.8;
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
      padding: 2rem;
      border-radius: 20px;
      box-shadow: 0 8px 32px rgba(135, 206, 235, 0.15);
      display: flex;
      align-items: center;
      gap: 1.5rem;
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
      overflow: hidden;
      border: 1px solid rgba(135, 206, 235, 0.1);

      &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 4px;
        background: linear-gradient(135deg, var(--primary), var(--accent));
      }

      &:hover {
        transform: translateY(-12px) scale(1.02);
        box-shadow: 0 16px 48px rgba(135, 206, 235, 0.25);
        border-color: var(--primary);
      }
    }

    .stat-icon {
      width: 85px;
      height: 85px;
      border-radius: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);

      i {
        font-size: 2.2rem;
        color: var(--white);
      }
    }

    .stat-content {
      flex: 1;

      .stat-value {
        font-size: 3rem;
        font-weight: 800;
        color: var(--text);
        margin-bottom: 0.5rem;
        line-height: 1;
        background: linear-gradient(135deg, var(--text), var(--primary));
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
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
      margin-top: 2.5rem;

      h2 {
        font-size: 1.75rem;
        font-weight: 600;
        color: var(--text);
        margin-bottom: 1.5rem;
        background: linear-gradient(135deg, var(--text), var(--primary));
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
      }
    }

    .actions-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 1.5rem;
      margin-bottom: 1.5rem;
    }

    .action-card {
      background: var(--white);
      padding: 2rem 1.5rem;
      border-radius: 20px;
      box-shadow: 0 8px 32px rgba(135, 206, 235, 0.15);
      display: flex;
      align-items: center;
      gap: 1rem;
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      color: var(--text);
      cursor: pointer;
      text-decoration: none;
      border: 1px solid rgba(135, 206, 235, 0.1);
      min-height: 100px;

      &:hover {
        transform: translateY(-8px) scale(1.02);
        box-shadow: 0 16px 48px rgba(135, 206, 235, 0.25);
        border-color: var(--primary);
        background: linear-gradient(135deg, rgba(135, 206, 235, 0.05), rgba(255, 215, 0, 0.05));

        i:last-child {
          transform: translateX(8px);
          color: var(--primary);
        }

        i:first-child {
          color: var(--primary);
          transform: scale(1.1);
        }
      }

      i:first-child {
        font-size: 2.2rem;
        color: var(--accent);
        width: 60px;
        text-align: center;
        transition: all 0.3s ease;
      }

      span {
        flex: 1;
        font-weight: 600;
        font-size: 1.1rem;
      }

      i:last-child {
        color: var(--text-light);
        transition: all 0.3s ease;
        font-size: 1.1rem;
      }
    }

    .members-section {
      margin-top: 3rem;
      background: var(--white);
      border-radius: 20px;
      box-shadow: 0 8px 32px rgba(135, 206, 235, 0.15);
      padding: 2.5rem;
      border: 1px solid rgba(135, 206, 235, 0.1);

      h2 {
        font-size: 1.75rem;
        font-weight: 600;
        color: var(--text);
        margin-bottom: 2rem;
        background: linear-gradient(135deg, var(--text), var(--primary));
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
      }
    }

    .filters-section {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
      gap: 1.5rem;
      flex-wrap: wrap;
      padding: 1.5rem;
      background: rgba(135, 206, 235, 0.05);
      border-radius: 16px;
      border: 1px solid rgba(135, 206, 235, 0.1);
    }

    .search-filter {
      display: flex;
      gap: 1rem;
      flex: 1;
      flex-wrap: wrap;

      input, select {
        padding: 0.875rem 1.25rem;
        border: 2px solid rgba(135, 206, 235, 0.2);
        border-radius: 12px;
        font-size: 1rem;
        min-width: 200px;
        background: var(--white);
        transition: all 0.3s ease;
        height: 48px;

        &:focus {
          outline: none;
          border-color: var(--primary);
          box-shadow: 0 0 0 3px rgba(135, 206, 235, 0.1);
        }

        &::placeholder {
          color: var(--text-light);
          opacity: 0.7;
        }
      }

      input {
        flex: 2;
        min-width: 300px;
      }
    }

    .btn-primary {
      padding: 0.875rem 2rem;
      background: linear-gradient(135deg, var(--primary), var(--primary-dark));
      color: var(--white);
      border: none;
      border-radius: 12px;
      font-weight: 600;
      font-size: 1rem;
      display: inline-flex;
      align-items: center;
      gap: 0.75rem;
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      white-space: nowrap;
      box-shadow: 0 4px 16px rgba(135, 206, 235, 0.3);
      height: 48px;

      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 24px rgba(135, 206, 235, 0.4);
        background: linear-gradient(135deg, var(--primary-dark), var(--primary));
      }

      &:active {
        transform: translateY(0);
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

    .btn-icon {
      width: 40px;
      height: 40px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: transparent;
      border: none;
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      color: var(--text-light);

      &:hover {
        background: linear-gradient(135deg, rgba(135, 206, 235, 0.1), rgba(255, 215, 0, 0.05));
        color: var(--primary);
        transform: scale(1.05);
      }

      &.danger:hover {
        background: linear-gradient(135deg, rgba(255, 71, 87, 0.1), rgba(255, 71, 87, 0.05));
        color: var(--danger);
      }
    }

    .members-table {
      overflow-x: auto;
      margin-bottom: 2rem;
      border-radius: 16px;
      box-shadow: 0 4px 16px rgba(135, 206, 235, 0.1);
      border: 1px solid rgba(135, 206, 235, 0.1);

      table {
        width: 100%;
        border-collapse: collapse;
        background: var(--white);
      }

      th {
        text-align: left;
        padding: 1.25rem 1rem;
        border-bottom: 2px solid rgba(135, 206, 235, 0.2);
        font-weight: 600;
        color: var(--text);
        background: rgba(135, 206, 235, 0.05);
        font-size: 0.9rem;
        text-transform: uppercase;
        letter-spacing: 0.5px;
      }

      td {
        padding: 1rem;
        border-bottom: 1px solid rgba(135, 206, 235, 0.1);
        vertical-align: middle;
        color: var(--text);
      }

      tr:hover {
        background: linear-gradient(135deg, rgba(135, 206, 235, 0.05), rgba(255, 215, 0, 0.02));
      }

      tr:last-child td {
        border-bottom: none;
      }
    }

    .member-cell {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .avatar-small {
      width: 36px;
      height: 36px;
      border-radius: 12px;
      background: linear-gradient(135deg, var(--primary), var(--primary-dark));
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--white);
      font-weight: 600;
      font-size: 0.8rem;
      box-shadow: 0 2px 8px rgba(135, 206, 235, 0.3);
    }

    .role-badge {
      padding: 0.5rem 1rem;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 600;
      display: inline-block;
      text-transform: uppercase;
      letter-spacing: 0.5px;

      &.president {
        background: linear-gradient(135deg, rgba(255, 165, 2, 0.15), rgba(255, 149, 0, 0.1));
        color: #FFA502;
        border: 1px solid rgba(255, 165, 2, 0.2);
      }

      &.hr-manager, &.finance-manager, &.media-manager {
        background: linear-gradient(135deg, rgba(135, 206, 235, 0.15), rgba(91, 160, 192, 0.1));
        color: var(--primary);
        border: 1px solid rgba(135, 206, 235, 0.2);
      }

      &.member {
        background: linear-gradient(135deg, rgba(46, 213, 115, 0.15), rgba(38, 201, 101, 0.1));
        color: #2ED573;
        border: 1px solid rgba(46, 213, 115, 0.2);
      }
    }

    .status-badge {
      padding: 0.5rem 1rem;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;

      &.status-active {
        background: linear-gradient(135deg, rgba(46, 213, 115, 0.15), rgba(38, 201, 101, 0.1));
        color: #2ED573;
        border: 1px solid rgba(46, 213, 115, 0.2);
      }

      &.status-pending {
        background: linear-gradient(135deg, rgba(255, 165, 2, 0.15), rgba(255, 149, 0, 0.1));
        color: #FFA502;
        border: 1px solid rgba(255, 165, 2, 0.2);
      }
    }

    .action-buttons {
      display: flex;
      gap: 0.5rem;
    }

    .upcoming-section {
      margin-top: 2.5rem;

      h2 {
        font-size: 1.75rem;
        font-weight: 600;
        color: var(--text);
        margin-bottom: 1.5rem;
        background: linear-gradient(135deg, var(--text), var(--primary));
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
      }
    }

    .upcoming-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      margin-bottom: 1.5rem;
    }

    .upcoming-item {
      background: var(--white);
      padding: 1.25rem 1.5rem;
      border-radius: 16px;
      box-shadow: 0 4px 16px rgba(135, 206, 235, 0.1);
      display: flex;
      align-items: center;
      gap: 1rem;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      color: var(--text);
      text-decoration: none;
      cursor: pointer;
      border: 1px solid rgba(135, 206, 235, 0.1);

      &:hover {
        transform: translateX(8px);
        box-shadow: 0 8px 24px rgba(135, 206, 235, 0.2);
        background: linear-gradient(135deg, rgba(135, 206, 235, 0.05), rgba(255, 215, 0, 0.02));
      }
    }

    .upcoming-title {
      font-weight: 600;
      flex: 1;
    }

    .upcoming-meta {
      color: var(--text-light);
      font-size: 0.9rem;
    }

    .recent-section {
      margin-top: 3rem;

      h2 {
        font-size: 1.75rem;
        font-weight: 600;
        color: var(--text);
        margin-bottom: 1.5rem;
      }
    }

    .recent-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .recent-item {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1rem;
      background: var(--white);
      border-radius: var(--border-radius);
      box-shadow: 0 2px 8px var(--shadow);
    }

    .recent-icon {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .recent-content {
      flex: 1;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .recent-title {
      font-weight: 500;
    }

    .recent-time {
      color: var(--text-light);
      font-size: 0.85rem;
    }

    .empty-state {
      text-align: center;
      padding: 3rem;
      color: var(--text-light);

      i {
        font-size: 3rem;
        margin-bottom: 1rem;
        color: var(--accent);
      }
    }

    .warning-message {
      background: rgba(255, 165, 2, 0.1);
      border: 1px solid #FFA502;
      border-radius: var(--border-radius);
      padding: 1rem;
      display: flex;
      align-items: center;
      gap: 0.75rem;
      color: #FFA502;
      margin-bottom: 1rem;

      i {
        font-size: 1.25rem;
      }
    }

    .warning-text {
      color: #FFA502;
      font-size: 0.85rem;
      margin-top: 0.25rem;
      display: block;
    }

    .debug-info {
      background: #f0f0f0;
      padding: 0.5rem;
      border-radius: 4px;
      margin-bottom: 1rem;
      font-size: 0.9rem;
      color: #666;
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
      background: var(--white);
      border-radius: var(--border-radius-lg);
      box-shadow: 0 8px 32px rgba(0,0,0,0.2);
      max-width: 500px;
      width: 100%;
      max-height: 90vh;
      overflow-y: auto;
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1.5rem 2rem;
      border-bottom: 1px solid var(--border);

      h3 {
        margin: 0;
        color: var(--text);
      }

      .btn-close {
        background: transparent;
        border: none;
        cursor: pointer;
        color: var(--text-light);
        font-size: 1.5rem;
      }
    }

    .modal-body {
      padding: 2rem;
    }

    .form-group {
      margin-bottom: 1.5rem;

      label {
        display: block;
        margin-bottom: 0.5rem;
        font-weight: 600;
        color: var(--text);
      }

      input, select {
        width: 100%;
        padding: 0.75rem 1rem;
        border: 2px solid var(--border);
        border-radius: var(--border-radius);
        font-size: 1rem;
      }

      input[disabled], select[disabled] {
        background: var(--bg);
        cursor: not-allowed;
      }
    }

    .form-actions {
      display: flex;
      gap: 1rem;
      justify-content: flex-end;
    }

    @media (max-width: 768px) {
      .dashboard {
        padding: 1rem 1.5rem;
      }

      .dashboard-header {
        h1 {
          font-size: 2rem;
        }

        .subtitle {
          font-size: 1rem;
        }
      }

      .stats-grid {
        grid-template-columns: 1fr;
      }

      .actions-grid {
        grid-template-columns: 1fr;
      }

      .filters-section {
        flex-direction: column;
        align-items: stretch;
        padding: 1rem;
      }

      .search-filter {
        flex-direction: column;
      }

      .search-filter input,
      .search-filter select {
        width: 100%;
        min-width: auto;
      }

      .members-section {
        padding: 1.5rem;
      }

      .recent-content {
        flex-direction: column;
        align-items: flex-start;
        gap: 0.25rem;
      }
    }
  `]
})
export class AdminDashboardComponent implements OnInit {
  private readonly clubService = inject(ClubService);
  private readonly eventService = inject(EventService);
  private readonly paymentService = inject(PaymentService);
  private readonly membershipService = inject(MembershipService);
  private readonly boardService = inject(ExecutiveBoardService);

  stats: StatCard[] = [];
  loading = true;
  error = '';
  upcomingEventsList: EventResponse[] = [];

  // Données
  clubs: ClubResponse[] = [];
  events: EventResponse[] = [];
  memberships: MembershipResponse[] = [];
  boardPositions: BoardPositionResponse[] = [];
  recentPayments: any[] = [];

  // Formulaire pour ajouter une position au bureau exécutif
  newPositionForm = {
    clubId: 0,
    position: '',
    studentId: 0,
    startDate: '',
    endDate: ''
  };

  // Étudiants disponibles pour les positions
  availableStudents: any[] = [];

  // Modales
  showAssignRoleModal = false;
  showChangeRoleModal = false;
  assigning = false;
  selectedMember: MembershipResponse | null = null;
  selectedRole: string = '';

  // Pour l'assignation de rôle
  selectedStudentId: string = '';
  selectedClubId: string = '';
  assignError: string = '';
  existingMembership: MembershipResponse | null = null;

  // Cache pour vérifier les adhésions existantes
  private membershipMap: Map<string, MembershipResponse> = new Map();

  // Pour debug
  debugStudents: UserResponse[] = [];

  // Properties for filtering members
  allMembers: MembershipResponse[] = [];
  filteredMembers: MembershipResponse[] = [];
  memberSearch: string = '';
  selectedClubFilter: string = '';
  selectedRoleFilter: string = '';

  ngOnInit(): void {
    this.loadStats();
    this.loadClubs();
    this.loadAllMembers();
  }

  private loadStats(): void {
    this.loading = true;
    this.error = '';

    this.clubService.getAll().subscribe({
      next: (clubs: ClubResponse[]) => {
        // Filter to show only the 4 specified clubs: WEBEST, ENACTUS, ELITE, FEYSA
        const clubList = (clubs || []).filter(club => 
          ['WEBEST', 'ENACTUS', 'ELITE', 'FEYSA'].includes(club.name?.toUpperCase())
        );
        const clubsCount = clubList.length;

        this.eventService.getAll(0, 100).subscribe({
          next: (eventsPage: any) => {
            try {
              const content: EventResponse[] = Array.isArray(eventsPage) ? eventsPage : eventsPage?.content || [];
              const eventsCount = content.length;
              const now = new Date();

              const upcoming = content
                .filter((e: EventResponse) => e.startDate && new Date(e.startDate) > now)
                .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())
                .slice(0, 5);
              this.upcomingEventsList = upcoming;

              this.paymentService.getAll().subscribe({
                next: (payments: any[]) => {
                  const totalPayments = payments?.reduce((sum, p) =>
                    sum + (p.status === 'VALIDATED' ? Number(p.amount) : 0), 0) || 0;

                  this.stats = [
                    {
                      title: 'Clubs',
                      value: clubsCount > 0 ? clubsCount : 'Aucun',
                      icon: 'fas fa-building',
                      color: 'linear-gradient(135deg, #2ed573, #26c965)',
                      gradient: 'linear-gradient(135deg, rgba(46, 213, 115, 0.1), rgba(38, 201, 101, 0.1))'
                    },
                    {
                      title: 'Événements',
                      value: eventsCount > 0 ? eventsCount : 'Aucun',
                      icon: 'fas fa-calendar-alt',
                      color: 'linear-gradient(135deg, #ffa502, #ff9500)',
                      gradient: 'linear-gradient(135deg, rgba(255, 165, 2, 0.1), rgba(255, 149, 0, 0.1))'
                    }
                  ];
                  this.loading = false;
                },
                error: (err: any) => {
                  console.error('Erreur chargement paiements:', err);
                  this.stats = [
                    {
                      title: 'Clubs',
                      value: clubsCount > 0 ? clubsCount : 'Aucun',
                      icon: 'fas fa-building',
                      color: 'linear-gradient(135deg, #2ed573, #26c965)',
                      gradient: 'linear-gradient(135deg, rgba(46, 213, 115, 0.1), rgba(38, 201, 101, 0.1))'
                    },
                    {
                      title: 'Événements',
                      value: eventsCount > 0 ? eventsCount : 'Aucun',
                      icon: 'fas fa-calendar-alt',
                      color: 'linear-gradient(135deg, #ffa502, #ff9500)',
                      gradient: 'linear-gradient(135deg, rgba(255, 165, 2, 0.1), rgba(255, 149, 0, 0.1))'
                    }
                  ];
                  this.loading = false;
                }
              });
            } catch (err) {
              console.error('Error parsing events:', err);
              this.handleError('Erreur lors du chargement des données');
            }
          },
          error: (err: any) => {
            console.error('Error loading events:', err);
            this.handleError('Erreur lors du chargement des événements');
          }
        });
      },
      error: (err: any) => {
        console.error('Error loading clubs:', err);
        this.handleError('Erreur lors du chargement des clubs');
      }
    });
  }

  private handleError(message: string): void {
    this.error = message;
    this.loading = false;
    this.stats = [];
  }

  private loadClubs(): void {
    this.clubService.getAll().subscribe({
      next: (clubs: ClubResponse[]) => {
        // Filter to show only the 4 specified clubs: WEBEST, ENACTUS, ELITE, FEYSA
        this.clubs = (clubs || []).filter(club => 
          ['WEBEST', 'ENACTUS', 'ELITE', 'FEYSA'].includes(club.name?.toUpperCase())
        );
        console.log('Clubs chargés:', this.clubs);
      },
      error: (err: any) => console.error('Erreur chargement clubs:', err)
    });
  }

  private loadAllMembers(): void {
    this.membershipService.getAll().subscribe({
      next: (members: MembershipResponse[]) => {
        this.allMembers = members || [];
        this.filteredMembers = this.allMembers;
        console.log('Members loaded:', this.allMembers);
      },
      error: (err: any) => console.error('Error loading members:', err)
    });
  }

  openAddMemberModal(): void {
    this.resetAssignForm();
    this.showAssignRoleModal = true;
  }

  // Vérifier si l'étudiant est déjà membre du club sélectionné
  checkExistingMembership(): void {
    if (!this.selectedStudentId || !this.selectedClubId) {
      this.existingMembership = null;
      return;
    }

    const key = `${this.selectedStudentId}-${this.selectedClubId}`;
    this.existingMembership = this.membershipMap.get(key) || null;

    if (this.existingMembership) {
      console.log('Membre existant trouvé:', this.existingMembership);
    }
  }

  filterMembers(): void {
    this.filteredMembers = this.allMembers.filter((member: MembershipResponse) => {
      const searchMatch = !this.memberSearch ||
        `${member.studentFirstName} ${member.studentLastName}`.toLowerCase()
          .includes(this.memberSearch.toLowerCase()) ||
        (member.studentEmail?.toLowerCase().includes(this.memberSearch.toLowerCase()) ?? false);

      const clubMatch = !this.selectedClubFilter ||
        member.clubId.toString() === this.selectedClubFilter;

      const roleMatch = !this.selectedRoleFilter ||
        (this.selectedRoleFilter === 'MEMBER' ? !member.role : member.role === this.selectedRoleFilter);

      return searchMatch && clubMatch && roleMatch;
    });
  }

  getClubName(clubId: number): string {
    const club = this.clubs.find(c => c.id === clubId);
    return club ? club.name : 'Club inconnu';
  }

  getRoleLabel(role?: string): string {
    const labels: Record<string, string> = {
      'PRESIDENT': 'Président',
      'HR_MANAGER': 'Responsable RH',
      'FINANCE_MANAGER': 'Responsable Finances',
      'MEDIA_MANAGER': 'Responsable Médias',
      'MEMBER': 'Membre'
    };
    return role ? labels[role] || role : 'Membre';
  }

  getRoleClass(role?: string): string {
    if (!role || role === 'MEMBER') return 'member';
    return role.toLowerCase().replace(/_/g, '-');
  }

  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      'ACTIVE': 'Actif',
      'PENDING': 'En attente'
    };
    return labels[status] || status;
  }

  getInitials(firstName: string, lastName: string): string {
    return `${firstName?.charAt(0) || ''}${lastName?.charAt(0) || ''}`.toUpperCase();
  }

  formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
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

  editMember(member: MembershipResponse): void {
    console.log('Modifier membre:', member);
  }

  changeRole(member: MembershipResponse): void {
    this.selectedMember = member;
    this.selectedRole = member.role || 'MEMBER';
    this.showChangeRoleModal = true;
  }

  removeMember(member: MembershipResponse): void {
    if (confirm(`Retirer ${member.studentFirstName} ${member.studentLastName} du club ?`)) {
      this.membershipService.delete(member.id).subscribe({
        next: () => {
          alert('Membre retiré avec succès');
          this.loadAllMembers();
        },
        error: (err: any) => alert('Erreur: ' + err.error?.message)
      });
    }
  }

  assignRole(): void {
    if (!this.selectedStudentId || !this.selectedClubId || !this.selectedRole) {
      this.assignError = 'Veuillez remplir tous les champs';
      return;
    }

    const studentId = parseInt(this.selectedStudentId);
    const clubId = parseInt(this.selectedClubId);

    if (isNaN(studentId) || isNaN(clubId)) {
      this.assignError = 'ID invalide';
      return;
    }

    // Vérifier si l'étudiant est déjà membre
    const key = `${studentId}-${clubId}`;
    const existingMember = this.membershipMap.get(key);

    if (existingMember) {
      // Mettre à jour le rôle existant
      this.assigning = true;
      if (this.selectedRole === 'MEMBER') {
        // Si c'est un membre simple, on ne fait rien de spécial
        alert(`Cet étudiant est déjà membre de ce club avec le rôle "${this.getRoleLabel(existingMember.role)}"`);
        this.assigning = false;
        return;
      } else {
        // Assigner un rôle de bureau
        const boardData: BoardPositionRequest = {
          clubId: clubId,
          studentId: studentId,
          position: this.selectedRole as 'PRESIDENT' | 'HR_MANAGER' | 'MEDIA_MANAGER' | 'FINANCE_MANAGER',
          startDate: new Date().toISOString().split('T')[0],
          endDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0]
        };

        this.boardService.assignRole(boardData).subscribe({
          next: () => {
            alert('Rôle assigné avec succès');
            this.closeModal();
            this.loadAllMembers();
            this.assigning = false;
          },
          error: (err: any) => {
            this.assignError = err.error?.message || 'Erreur lors de l\'assignation';
            this.assigning = false;
          }
        });
      }
    } else {
      // Créer une nouvelle adhésion
      this.assigning = true;
      const membershipData = {
        studentId: studentId,
        clubId: clubId,
        role: this.selectedRole,
        startDate: new Date().toISOString().split('T')[0]
      };

      this.membershipService.create(membershipData).subscribe({
        next: () => {
          alert('Membre ajouté avec succès');
          this.closeModal();
          this.loadAllMembers();
          this.assigning = false;
        },
        error: (err: any) => {
          this.assignError = err.error?.message || 'Erreur lors de l\'ajout';
          this.assigning = false;
        }
      });
    }
  }

  updateMemberRole(): void {
    if (!this.selectedMember || !this.selectedRole) return;

    if (this.selectedRole === 'MEMBER') {
      if (this.selectedMember.role && this.selectedMember.role !== 'MEMBER') {
        this.boardService.revoke(this.selectedMember.id).subscribe({
          next: () => {
            alert('Rôle mis à jour avec succès');
            this.closeModal();
            this.loadAllMembers();
          },
          error: (err: any) => alert('Erreur: ' + err.error?.message)
        });
      } else {
        alert('Rôle mis à jour avec succès');
        this.closeModal();
        this.loadAllMembers();
      }
    } else {
      const boardData: BoardPositionRequest = {
        clubId: this.selectedMember.clubId,
        studentId: this.selectedMember.studentId,
        position: this.selectedRole as 'PRESIDENT' | 'HR_MANAGER' | 'MEDIA_MANAGER' | 'FINANCE_MANAGER',
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0]
      };

      this.boardService.assignRole(boardData).subscribe({
        next: () => {
          alert('Rôle mis à jour avec succès');
          this.closeModal();
          this.loadAllMembers();
        },
        error: (err: any) => alert('Erreur: ' + err.error?.message)
      });
    }
  }

  private resetAssignForm(): void {
    this.selectedStudentId = '';
    this.selectedClubId = '';
    this.selectedRole = '';
    this.assignError = '';
    this.existingMembership = null;
  }

  closeModal(): void {
    this.showAssignRoleModal = false;
    this.showChangeRoleModal = false;
    this.assigning = false;
    this.selectedMember = null;
    this.selectedRole = '';
    this.resetAssignForm();
  }
}
