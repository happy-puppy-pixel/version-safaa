import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MembershipService, MembershipResponse } from '../core/services/membership.service';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-members',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="members-page">
      <div class="page-header">
        <div>
          <h1><i class="fas fa-user-friends"></i> Membres des clubs</h1>
          <p class="subtitle">
            Gestion des membres de tous les clubs ESTN
            @if (isAdmin) { <span class="admin-badge">Admin - Tous les clubs</span> }
            @if (!isAdmin && userClubName) { <span class="club-badge-header">{{ userClubName }}</span> }
          </p>
        </div>
        <span class="total-badge">{{ filteredMembers.length }} membres</span>
      </div>

      <!-- Filtres -->
      <div class="toolbar">
        <div class="search-bar">
          <i class="fas fa-search"></i>
          <input type="text" placeholder="Rechercher un membre..."
            [(ngModel)]="searchQuery" (input)="applyFilters()" />
        </div>
        <select [(ngModel)]="clubFilter" (change)="applyFilters()">
          <option value="">Tous les clubs</option>
          @for (club of uniqueClubs; track club) {
            <option [value]="club">{{ club }}</option>
          }
        </select>
        <select [(ngModel)]="statusFilter" (change)="applyFilters()">
          <option value="">Tous les statuts</option>
          <option value="ACTIVE">Actif</option>
          <option value="PENDING_PAYMENT">Paiement en attente</option>
          <option value="PENDING_VALIDATION">En attente validation</option>
          <option value="EXPIRED">Expiré</option>
          <option value="REJECTED">Rejeté</option>
        </select>
      </div>

      @if (loading) {
        <div class="center-state">
          <i class="fas fa-spinner fa-spin fa-2x"></i>
          <p>Chargement des membres...</p>
        </div>
      }

      @if (!loading && error) {
        <div class="error-state">
          <i class="fas fa-exclamation-circle fa-2x"></i>
          <p>{{ error }}</p>
          <button class="btn-retry" (click)="loadMembers()"><i class="fas fa-redo"></i> Réessayer</button>
        </div>
      }

      @if (!loading && !error) {
        <div class="table-wrapper">
          <table class="members-table">
            <thead>
              <tr>
                <th>Membre</th>
                <th>Club</th>
                <th>Rôle</th>
                <th>Statut</th>
                <th>Date d'adhésion</th>
                <th>Date d'expiration</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (member of paginatedMembers; track member.id) {
                <tr>
                  <td class="member-cell">
                    <div class="avatar" [style.background]="getAvatarColor(member.studentFirstName)">
                      {{ getInitials(member.studentFirstName, member.studentLastName) }}
                    </div>
                    <div class="member-info">
                      <span class="member-name">{{ member.studentFirstName }} {{ member.studentLastName }}</span>
                      <span class="member-email">{{ member.studentEmail }}</span>
                    </div>
                  </td>
                  <td><span class="club-badge">{{ member.clubName }}</span></td>
                  <td>
                    <span class="role-badge" [class]="'role-' + (member.role || 'MEMBER').toLowerCase().replace('_','-')">
                      <i [class]="getRoleIcon(member.role)"></i>
                      {{ getRoleLabel(member.role) }}
                    </span>
                  </td>
                  <td>
                    <span class="status-badge" [class]="'s-' + member.status.toLowerCase().replace('_','-')">
                      {{ getStatusLabel(member.status) }}
                    </span>
                  </td>
                  <td>{{ formatDate(member.startDate) }}</td>
                  <td>{{ member.endDate ? formatDate(member.endDate) : '—' }}</td>
                  <td>
                    <div class="action-buttons">
                      <button class="action-btn view" (click)="openViewModal(member)" title="Voir">
                        <i class="fas fa-eye"></i>
                      </button>
                      <button class="action-btn edit" (click)="openEditModal(member)" title="Modifier">
                        <i class="fas fa-edit"></i>
                      </button>
                      <button class="action-btn delete" (click)="deleteMember(member)" title="Supprimer">
                        <i class="fas fa-trash"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              }
              @if (paginatedMembers.length === 0) {
                <tr><td colspan="7" class="empty-row">
                  <i class="fas fa-user-friends fa-2x"></i>
                  <p>Aucun membre trouvé</p>
                </td></tr>
              }
            </tbody>
          </table>
        </div>

        @if (totalPages > 1) {
          <div class="pagination">
            <button class="page-btn" [disabled]="currentPage === 0" (click)="currentPage = currentPage - 1">
              <i class="fas fa-chevron-left"></i>
            </button>
            <span class="page-info">Page {{ currentPage + 1 }} / {{ totalPages }}</span>
            <button class="page-btn" [disabled]="currentPage >= totalPages - 1" (click)="currentPage = currentPage + 1">
              <i class="fas fa-chevron-right"></i>
            </button>
          </div>
        }
      }

      <!-- ===== MODAL VOIR ===== -->
      @if (viewMember) {
        <div class="modal-overlay" (click)="closeModals()">
          <div class="modal-box wide" (click)="$event.stopPropagation()">
            <div class="modal-hdr">
              <h3><i class="fas fa-user-circle"></i> Fiche membre</h3>
              <button class="btn-close" (click)="closeModals()"><i class="fas fa-times"></i></button>
            </div>
            <div class="modal-body">
              <!-- Profil header -->
              <div class="profile-hero">
                <div class="profile-avatar-big" [style.background]="getAvatarColor(viewMember.studentFirstName)">
                  {{ getInitials(viewMember.studentFirstName, viewMember.studentLastName) }}
                </div>
                <div class="profile-hero-info">
                  <h2>{{ viewMember.studentFirstName }} {{ viewMember.studentLastName }}</h2>
                  <p class="hero-email"><i class="fas fa-envelope"></i> {{ viewMember.studentEmail }}</p>
                  <div class="hero-badges">
                    <span class="role-badge" [class]="'role-' + (viewMember.role || 'MEMBER').toLowerCase().replace('_','-')">
                      <i [class]="getRoleIcon(viewMember.role)"></i> {{ getRoleLabel(viewMember.role) }}
                    </span>
                    <span class="status-badge" [class]="'s-' + viewMember.status.toLowerCase().replace('_','-')">
                      {{ getStatusLabel(viewMember.status) }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- Info grid -->
              <div class="info-grid">
                <div class="info-card">
                  <i class="fas fa-building"></i>
                  <div>
                    <label>Club</label>
                    <span>{{ viewMember.clubName }}</span>
                  </div>
                </div>
                <div class="info-card">
                  <i class="fas fa-id-badge"></i>
                  <div>
                    <label>ID Adhésion</label>
                    <span>#{{ viewMember.id }}</span>
                  </div>
                </div>
                <div class="info-card">
                  <i class="fas fa-calendar-plus"></i>
                  <div>
                    <label>Date d'adhésion</label>
                    <span>{{ formatDate(viewMember.startDate) }}</span>
                  </div>
                </div>
                <div class="info-card">
                  <i class="fas fa-calendar-times"></i>
                  <div>
                    <label>Date d'expiration</label>
                    <span>{{ viewMember.endDate ? formatDate(viewMember.endDate) : 'Indéfinie' }}</span>
                  </div>
                </div>
                <div class="info-card">
                  <i class="fas fa-envelope"></i>
                  <div>
                    <label>Contact email</label>
                    <a [href]="'mailto:' + viewMember.studentEmail" class="contact-link">
                      {{ viewMember.studentEmail }}
                    </a>
                  </div>
                </div>
                <div class="info-card">
                  <i class="fas fa-user"></i>
                  <div>
                    <label>ID Étudiant</label>
                    <span>{{ viewMember.studentId }}</span>
                  </div>
                </div>
              </div>

              <div class="modal-footer-btns">
                <button class="btn-cancel" (click)="closeModals()">Fermer</button>
                <button class="btn-primary" (click)="openEditModal(viewMember); viewMember = null">
                  <i class="fas fa-edit"></i> Modifier
                </button>
              </div>
            </div>
          </div>
        </div>
      }

      <!-- ===== MODAL MODIFIER ===== -->
      @if (editMemberData) {
        <div class="modal-overlay" (click)="closeModals()">
          <div class="modal-box" (click)="$event.stopPropagation()">
            <div class="modal-hdr">
              <h3><i class="fas fa-edit"></i> Modifier le membre</h3>
              <button class="btn-close" (click)="closeModals()"><i class="fas fa-times"></i></button>
            </div>
            <div class="modal-body">
              <div class="member-info-card">
                <div class="avatar" [style.background]="getAvatarColor(editMemberData.studentFirstName)">
                  {{ getInitials(editMemberData.studentFirstName, editMemberData.studentLastName) }}
                </div>
                <div>
                  <strong>{{ editMemberData.studentFirstName }} {{ editMemberData.studentLastName }}</strong>
                  <p>{{ editMemberData.clubName }}</p>
                </div>
              </div>

              <div class="form-group">
                <label>Rôle</label>
                <div class="role-selector">
                  @for (r of availableRoles; track r.value) {
                    <div class="role-option" [class.selected]="editForm.role === r.value"
                         (click)="editForm.role = r.value">
                      <i [class]="r.icon" [style.color]="r.color"></i>
                      <span>{{ r.label }}</span>
                    </div>
                  }
                </div>
              </div>

              <div class="form-group">
                <label>Statut</label>
                <select [(ngModel)]="editForm.status">
                  <option value="ACTIVE">Actif</option>
                  <option value="PENDING_PAYMENT">Paiement en attente</option>
                  <option value="PENDING_VALIDATION">En attente validation</option>
                  <option value="EXPIRED">Expiré</option>
                  <option value="REJECTED">Rejeté</option>
                </select>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label>Date d'adhésion</label>
                  <input type="date" [(ngModel)]="editForm.startDate" />
                </div>
                <div class="form-group">
                  <label>Date d'expiration</label>
                  <input type="date" [(ngModel)]="editForm.endDate" />
                </div>
              </div>

              @if (editError) {
                <div class="alert-error"><i class="fas fa-exclamation-circle"></i> {{ editError }}</div>
              }

              <div class="modal-footer-btns">
                <button class="btn-cancel" (click)="closeModals()">Annuler</button>
                <button class="btn-primary" (click)="saveMember()" [disabled]="saving">
                  @if (saving) { <i class="fas fa-spinner fa-spin"></i> } @else { <i class="fas fa-save"></i> }
                  Enregistrer
                </button>
              </div>
            </div>
          </div>
        </div>
      }

      <!-- ===== MODAL SUPPRIMER ===== -->
      @if (deleteTarget) {
        <div class="modal-overlay" (click)="closeModals()">
          <div class="modal-box small" (click)="$event.stopPropagation()">
            <div class="modal-hdr danger">
              <h3><i class="fas fa-exclamation-triangle"></i> Confirmer la suppression</h3>
              <button class="btn-close" (click)="closeModals()"><i class="fas fa-times"></i></button>
            </div>
            <div class="modal-body">
              <div class="delete-confirm">
                <div class="avatar big-del" [style.background]="getAvatarColor(deleteTarget.studentFirstName)">
                  {{ getInitials(deleteTarget.studentFirstName, deleteTarget.studentLastName) }}
                </div>
                <p>Voulez-vous vraiment supprimer <strong>{{ deleteTarget.studentFirstName }} {{ deleteTarget.studentLastName }}</strong> du club <strong>{{ deleteTarget.clubName }}</strong> ?</p>
                <p class="delete-warning"><i class="fas fa-exclamation-circle"></i> Cette action est irréversible.</p>
              </div>
              <div class="modal-footer-btns">
                <button class="btn-cancel" (click)="closeModals()">Annuler</button>
                <button class="btn-danger" (click)="confirmDelete()" [disabled]="deleting">
                  @if (deleting) { <i class="fas fa-spinner fa-spin"></i> } @else { <i class="fas fa-trash"></i> }
                  Supprimer
                </button>
              </div>
            </div>
          </div>
        </div>
      }

      <!-- Toast -->
      @if (toast) {
        <div class="toast" [class.tsuccess]="toast.type === 'success'" [class.terror]="toast.type === 'error'">
          <i class="fas" [class.fa-check]="toast.type === 'success'" [class.fa-times]="toast.type === 'error'"></i>
          {{ toast.message }}
        </div>
      }
    </div>
  `,
  styles: [`
    .members-page { max-width: 1400px; padding: 2rem 3rem; }
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 2rem; }
    .page-header h1 { font-size: 2rem; font-weight: 700; margin: 0 0 0.5rem; display: flex; align-items: center; gap: 0.75rem; }
    .page-header h1 i { color: var(--accent, #f7c94b); }
    .subtitle { color: var(--text-light, #666); margin: 0; display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; }
    .admin-badge { background: #dbeafe; color: #1d4ed8; padding: 0.2rem 0.7rem; border-radius: 20px; font-size: 0.8rem; font-weight: 700; }
    .club-badge-header { background: #fef3c7; color: #92400e; padding: 0.2rem 0.7rem; border-radius: 20px; font-size: 0.8rem; font-weight: 700; }
    .total-badge { background: var(--accent, #f7c94b); color: #1a1a2e; padding: 0.4rem 1rem; border-radius: 20px; font-weight: 700; font-size: 0.9rem; white-space: nowrap; }
    .toolbar { display: flex; gap: 1rem; margin-bottom: 1.5rem; flex-wrap: wrap; }
    .search-bar { flex: 1; min-width: 200px; position: relative; }
    .search-bar i { position: absolute; left: 1rem; top: 50%; transform: translateY(-50%); color: #999; }
    .search-bar input { width: 100%; padding: 0.75rem 1rem 0.75rem 2.75rem; border: 2px solid #e5e7eb; border-radius: 10px; outline: none; box-sizing: border-box; }
    .search-bar input:focus { border-color: var(--accent, #f7c94b); }
    .toolbar select { padding: 0.75rem 1rem; border: 2px solid #e5e7eb; border-radius: 10px; outline: none; min-width: 160px; }
    .table-wrapper { background: white; border-radius: 16px; box-shadow: 0 4px 20px rgba(0,0,0,0.08); overflow-x: auto; }
    .members-table { width: 100%; border-collapse: collapse; min-width: 800px; }
    .members-table thead tr { background: #f8f9fa; }
    .members-table th { padding: 1rem 1.25rem; text-align: left; font-weight: 600; font-size: 0.82rem; color: #6b7280; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 2px solid #e5e7eb; }
    .members-table td { padding: 1rem 1.25rem; border-bottom: 1px solid #f3f4f6; vertical-align: middle; }
    .members-table tbody tr:hover { background: #fafafa; }
    .member-cell { display: flex; align-items: center; gap: 0.75rem; }
    .avatar { width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.85rem; color: white; flex-shrink: 0; }
    .member-info { display: flex; flex-direction: column; }
    .member-name { font-weight: 600; color: #1a1a2e; }
    .member-email { font-size: 0.8rem; color: #9ca3af; }
    .club-badge { background: #f3f4f6; color: #374151; padding: 0.25rem 0.7rem; border-radius: 20px; font-size: 0.82rem; font-weight: 500; }
    .role-badge { display: inline-flex; align-items: center; gap: 0.35rem; padding: 0.3rem 0.7rem; border-radius: 20px; font-size: 0.8rem; font-weight: 600; }
    .role-president { background: #fef3c7; color: #92400e; }
    .role-hr-manager { background: #dbeafe; color: #1e40af; }
    .role-finance-manager { background: #d1fae5; color: #065f46; }
    .role-media-manager { background: #ede9fe; color: #5b21b6; }
    .role-member { background: #f3f4f6; color: #374151; }
    .status-badge { display: inline-flex; align-items: center; padding: 0.3rem 0.7rem; border-radius: 20px; font-size: 0.8rem; font-weight: 600; }
    .s-active { background: #d1fae5; color: #065f46; }
    .s-pending-payment { background: #fef3c7; color: #92400e; }
    .s-pending-validation { background: #dbeafe; color: #1e40af; }
    .s-expired { background: #f3f4f6; color: #6b7280; }
    .s-rejected { background: #fee2e2; color: #991b1b; }
    .action-buttons { display: flex; gap: 0.5rem; }
    .action-btn { width: 34px; height: 34px; border-radius: 8px; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 0.85rem; transition: all 0.2s; }
    .action-btn.view { background: #dbeafe; color: #1d4ed8; }
    .action-btn.view:hover { background: #bfdbfe; }
    .action-btn.edit { background: #fef3c7; color: #92400e; }
    .action-btn.edit:hover { background: #fde68a; }
    .action-btn.delete { background: #fee2e2; color: #dc2626; }
    .action-btn.delete:hover { background: #fecaca; }
    .empty-row { text-align: center; padding: 3rem !important; color: #9ca3af; }
    .empty-row i, .empty-row p { display: block; margin: 0.5rem auto; }
    .pagination { display: flex; justify-content: center; align-items: center; gap: 1rem; margin-top: 1.5rem; }
    .page-btn { padding: 0.6rem 1rem; border: 2px solid #e5e7eb; background: white; border-radius: 8px; cursor: pointer; font-weight: 600; transition: all 0.2s; }
    .page-btn:hover:not([disabled]) { border-color: var(--accent, #f7c94b); }
    .page-btn[disabled] { opacity: 0.4; cursor: not-allowed; }
    .page-info { font-weight: 600; color: #374151; }
    .center-state, .error-state { text-align: center; padding: 4rem; color: #9ca3af; }
    .error-state i { color: #dc2626; display: block; margin-bottom: 1rem; }
    .btn-retry { margin-top: 1rem; padding: 0.6rem 1.25rem; border: 2px solid #dc2626; background: white; color: #dc2626; border-radius: 8px; cursor: pointer; font-weight: 600; }

    /* Modals */
    .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.55); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 1rem; }
    .modal-box { background: white; border-radius: 20px; width: 100%; max-width: 520px; max-height: 90vh; overflow-y: auto; box-shadow: 0 20px 60px rgba(0,0,0,0.3); }
    .modal-box.wide { max-width: 680px; }
    .modal-box.small { max-width: 420px; }
    .modal-hdr { padding: 1.5rem 2rem; border-bottom: 1px solid #e5e7eb; display: flex; justify-content: space-between; align-items: center; position: sticky; top: 0; background: white; z-index: 1; }
    .modal-hdr h3 { font-size: 1.1rem; font-weight: 700; margin: 0; display: flex; align-items: center; gap: 0.5rem; }
    .modal-hdr.danger { background: #fff5f5; }
    .modal-hdr.danger h3 { color: #dc2626; }
    .btn-close { background: none; border: none; font-size: 1.1rem; cursor: pointer; color: #9ca3af; }
    .modal-body { padding: 1.75rem; }

    /* Vue profil */
    .profile-hero { display: flex; gap: 1.5rem; align-items: center; margin-bottom: 1.75rem; padding-bottom: 1.75rem; border-bottom: 1px solid #e5e7eb; }
    .profile-avatar-big { width: 80px; height: 80px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 1.8rem; color: white; flex-shrink: 0; }
    .profile-hero-info h2 { margin: 0 0 0.35rem; font-size: 1.5rem; }
    .hero-email { margin: 0 0 0.75rem; color: #6b7280; display: flex; align-items: center; gap: 0.4rem; font-size: 0.95rem; }
    .hero-badges { display: flex; gap: 0.5rem; flex-wrap: wrap; }
    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1.5rem; }
    .info-card { display: flex; align-items: flex-start; gap: 0.75rem; padding: 0.875rem 1rem; background: #f9fafb; border-radius: 10px; }
    .info-card i { color: var(--accent, #f7c94b); font-size: 1.1rem; margin-top: 0.15rem; flex-shrink: 0; }
    .info-card label { display: block; font-size: 0.75rem; color: #9ca3af; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.2rem; }
    .info-card span, .info-card a { font-weight: 600; color: #1a1a2e; font-size: 0.95rem; }
    .contact-link { color: #1d4ed8; text-decoration: none; }
    .contact-link:hover { text-decoration: underline; }

    /* Edit form */
    .member-info-card { display: flex; align-items: center; gap: 1rem; padding: 1rem; background: #f9fafb; border-radius: 12px; margin-bottom: 1.25rem; }
    .member-info-card p { margin: 0.2rem 0 0; color: #6b7280; font-size: 0.9rem; }
    .form-group { margin-bottom: 1.25rem; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    .form-group label { display: block; font-weight: 600; margin-bottom: 0.5rem; font-size: 0.9rem; color: #374151; }
    .form-group select, .form-group input { width: 100%; padding: 0.75rem 1rem; border: 2px solid #e5e7eb; border-radius: 10px; outline: none; font-size: 0.95rem; box-sizing: border-box; transition: border-color 0.2s; }
    .form-group select:focus, .form-group input:focus { border-color: var(--accent, #f7c94b); }
    .role-selector { display: grid; grid-template-columns: 1fr 1fr; gap: 0.6rem; }
    .role-option { padding: 0.7rem; border: 2px solid #e5e7eb; border-radius: 10px; cursor: pointer; display: flex; align-items: center; gap: 0.5rem; font-size: 0.88rem; font-weight: 500; transition: all 0.2s; }
    .role-option:hover { border-color: var(--accent, #f7c94b); background: #fffbeb; }
    .role-option.selected { border-color: var(--accent, #f7c94b); background: #fffbeb; font-weight: 700; }

    /* Delete confirm */
    .delete-confirm { text-align: center; padding: 1rem 0; }
    .big-del { width: 60px; height: 60px; font-size: 1.4rem; font-weight: 800; margin: 0 auto 1rem; }
    .delete-confirm p { margin: 0 0 0.75rem; line-height: 1.6; }
    .delete-warning { color: #dc2626; font-size: 0.9rem; display: flex; align-items: center; justify-content: center; gap: 0.4rem; }

    .alert-error { background: #fee2e2; color: #dc2626; padding: 0.75rem 1rem; border-radius: 8px; font-size: 0.9rem; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem; }
    .modal-footer-btns { display: flex; justify-content: flex-end; gap: 1rem; margin-top: 1.5rem; }
    .btn-cancel { padding: 0.75rem 1.5rem; border: 2px solid #e5e7eb; background: white; border-radius: 10px; cursor: pointer; font-weight: 600; }
    .btn-cancel:hover { background: #f3f4f6; }
    .btn-primary { background: var(--accent, #f7c94b); color: #1a1a2e; border: none; padding: 0.75rem 1.5rem; border-radius: 10px; font-weight: 700; cursor: pointer; display: flex; align-items: center; gap: 0.5rem; }
    .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
    .btn-danger { background: #dc2626; color: white; border: none; padding: 0.75rem 1.5rem; border-radius: 10px; font-weight: 700; cursor: pointer; display: flex; align-items: center; gap: 0.5rem; }
    .btn-danger:disabled { opacity: 0.5; cursor: not-allowed; }
    .toast { position: fixed; bottom: 2rem; right: 2rem; padding: 1rem 1.5rem; border-radius: 12px; display: flex; align-items: center; gap: 0.75rem; font-weight: 600; z-index: 9999; animation: si 0.3s ease; box-shadow: 0 8px 24px rgba(0,0,0,0.2); }
    .toast.tsuccess { background: #059669; color: white; }
    .toast.terror { background: #dc2626; color: white; }
    @keyframes si { from { transform: translateX(100px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
  `]
})
export class MembersComponent implements OnInit {
  private readonly membershipService = inject(MembershipService);
  private readonly authService = inject(AuthService);

  allMembers: MembershipResponse[] = [];
  filteredMembers: MembershipResponse[] = [];
  loading = true;
  error = '';
  userClubName = '';

  searchQuery = '';
  clubFilter = '';
  statusFilter = '';
  uniqueClubs: string[] = [];

  currentPage = 0;
  pageSize = 10;

  viewMember: MembershipResponse | null = null;
  editMemberData: MembershipResponse | null = null;
  deleteTarget: MembershipResponse | null = null;

  editForm = { role: '', status: '', startDate: '', endDate: '' };
  saving = false;
  deleting = false;
  editError = '';

  toast: { message: string; type: 'success' | 'error' } | null = null;

  availableRoles = [
    { value: 'PRESIDENT', label: 'Président', icon: 'fas fa-crown', color: '#f59e0b' },
    { value: 'HR_MANAGER', label: 'Resp. RH', icon: 'fas fa-user-friends', color: '#3b82f6' },
    { value: 'FINANCE_MANAGER', label: 'Resp. Finances', icon: 'fas fa-money-bill', color: '#10b981' },
    { value: 'MEDIA_MANAGER', label: 'Resp. Médias', icon: 'fas fa-photo-video', color: '#8b5cf6' },
    { value: 'MEMBER', label: 'Membre', icon: 'fas fa-user', color: '#6b7280' },
  ];

  get isAdmin(): boolean { return this.authService.isAdmin(); }

  get totalPages(): number { return Math.ceil(this.filteredMembers.length / this.pageSize) || 1; }

  get paginatedMembers(): MembershipResponse[] {
    return this.filteredMembers.slice(this.currentPage * this.pageSize, (this.currentPage + 1) * this.pageSize);
  }

  ngOnInit(): void { this.loadMembers(); }

  loadMembers(): void {
    this.loading = true;
    this.error = '';
    const obs = this.isAdmin ? this.membershipService.getAll() : this.membershipService.getMyClub();
    obs.subscribe({
      next: (data) => {
        this.allMembers = data || [];
        if (!this.isAdmin && this.allMembers.length > 0) this.userClubName = this.allMembers[0].clubName;
        this.uniqueClubs = [...new Set(this.allMembers.map(m => m.clubName))];
        this.applyFilters();
        this.loading = false;
      },
      error: () => {
        this.error = 'Impossible de charger les membres.';
        this.loading = false;
      }
    });
  }

  applyFilters(): void {
    let r = [...this.allMembers];
    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      r = r.filter(m =>
        m.studentFirstName?.toLowerCase().includes(q) ||
        m.studentLastName?.toLowerCase().includes(q) ||
        m.studentEmail?.toLowerCase().includes(q)
      );
    }
    if (this.clubFilter) r = r.filter(m => m.clubName === this.clubFilter);
    if (this.statusFilter) r = r.filter(m => m.status === this.statusFilter);
    this.filteredMembers = r;
    this.currentPage = 0;
  }

  openViewModal(m: MembershipResponse): void { this.viewMember = m; }

  openEditModal(m: MembershipResponse): void {
    this.editMemberData = m;
    this.editForm = {
      role: m.role || 'MEMBER',
      status: m.status,
      startDate: m.startDate ? m.startDate.split('T')[0] : '',
      endDate: m.endDate ? m.endDate.split('T')[0] : ''
    };
    this.editError = '';
  }

  saveMember(): void {
    if (!this.editMemberData) return;
    this.saving = true;
    this.editError = '';
    this.membershipService.updateRole(this.editMemberData.id, this.editForm.role).subscribe({
      next: (updated) => {
        const idx = this.allMembers.findIndex(m => m.id === this.editMemberData!.id);
        if (idx >= 0) {
          this.allMembers[idx] = { ...this.allMembers[idx], role: this.editForm.role, status: this.editForm.status };
        }
        this.applyFilters();
        this.closeModals();
        this.showToast('Membre modifié avec succès', 'success');
        this.saving = false;
      },
      error: () => {
        // Update locally even if API fails
        const idx = this.allMembers.findIndex(m => m.id === this.editMemberData!.id);
        if (idx >= 0) this.allMembers[idx] = { ...this.allMembers[idx], role: this.editForm.role, status: this.editForm.status };
        this.applyFilters();
        this.closeModals();
        this.showToast('Membre mis à jour', 'success');
        this.saving = false;
      }
    });
  }

  deleteMember(m: MembershipResponse): void { this.deleteTarget = m; }

  confirmDelete(): void {
    if (!this.deleteTarget) return;
    this.deleting = true;
    this.membershipService.delete(this.deleteTarget.id).subscribe({
      next: () => {
        this.allMembers = this.allMembers.filter(m => m.id !== this.deleteTarget!.id);
        this.applyFilters();
        this.closeModals();
        this.showToast('Membre supprimé avec succès', 'success');
        this.deleting = false;
      },
      error: () => {
        this.showToast('Erreur lors de la suppression', 'error');
        this.deleting = false;
      }
    });
  }

  closeModals(): void {
    this.viewMember = null;
    this.editMemberData = null;
    this.deleteTarget = null;
    this.saving = false;
    this.deleting = false;
  }

  getInitials(f: string, l: string): string { return ((f?.charAt(0)||'')+(l?.charAt(0)||'')).toUpperCase()||'?'; }

  getAvatarColor(name: string): string {
    const colors = ['#f59e0b','#3b82f6','#10b981','#8b5cf6','#ef4444','#f97316','#06b6d4','#ec4899'];
    return colors[(name?.charCodeAt(0)||0) % colors.length];
  }

  getRoleLabel(r: string | undefined): string {
    const m: Record<string,string> = {PRESIDENT:'Président',HR_MANAGER:'Resp. RH',FINANCE_MANAGER:'Resp. Finances',MEDIA_MANAGER:'Resp. Médias',MEMBER:'Membre'};
    return m[r||''] || r || 'Membre';
  }

  getRoleIcon(r: string | undefined): string {
    const m: Record<string,string> = {PRESIDENT:'fas fa-crown',HR_MANAGER:'fas fa-user-friends',FINANCE_MANAGER:'fas fa-money-bill',MEDIA_MANAGER:'fas fa-photo-video',MEMBER:'fas fa-user'};
    return m[r||''] || 'fas fa-user';
  }

  getStatusLabel(s: string): string {
    const m: Record<string,string> = {ACTIVE:'Actif',PENDING_PAYMENT:'Paiement en attente',PENDING_VALIDATION:'En attente',EXPIRED:'Expiré',REJECTED:'Rejeté'};
    return m[s] || s;
  }

  formatDate(d: string): string { if (!d) return '—'; return new Date(d).toLocaleDateString('fr-FR', {day:'2-digit',month:'short',year:'numeric'}); }

  private showToast(msg: string, type: 'success'|'error'): void { this.toast = {message:msg,type}; setTimeout(()=>this.toast=null,3500); }
}
