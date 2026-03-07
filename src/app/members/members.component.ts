import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MembershipService, MembershipResponse } from '../core/services/membership.service';
import { AuthService } from '../core/services/auth.service';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-members',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="members-page">
      <div class="page-header">
        <h1>Membres des clubs</h1>
        <p class="subtitle">
          Gestion des membres de tous les clubs ESTN
          <span *ngIf="isAdmin" class="admin-badge">Admin - Tous les clubs</span>
          <span *ngIf="!isAdmin && !isLoading && userClubName" class="club-badge-header">{{ userClubName }}</span>
        </p>
      </div>

      <!-- Message de débogage temporaire -->
      <div *ngIf="debugInfo" class="debug-info">
        <pre>{{ debugInfo }}</pre>
      </div>

      <div *ngIf="loading" class="loading">
        <i class="fas fa-spinner fa-spin"></i>
        <p>Chargement des membres...</p>
      </div>

      <div *ngIf="!loading && error" class="error-message">
        <i class="fas fa-exclamation-circle"></i>
        <p>{{ error }}</p>
        <p class="error-details" *ngIf="errorDetails">{{ errorDetails }}</p>
        <button type="button" class="btn-retry" (click)="loadMembers()">
          <i class="fas fa-redo"></i> Réessayer
        </button>
        <button type="button" class="btn-debug" (click)="testApiEndpoints()">
          <i class="fas fa-bug"></i> Tester les endpoints
        </button>
      </div>

      <div *ngIf="!loading && !error">
        <div class="table-container" *ngIf="members.length > 0">
          <table class="members-table">
            <thead>
            <tr>
              <th>Membre</th>
              <th>Club</th>
              <th>Statut</th>
              <th>Date d'adhésion</th>
              <th>Date d'expiration</th>
              <th>Actions</th>
            </tr>
            </thead>
            <tbody>
            <tr *ngFor="let member of paginatedMembers; trackBy: trackById">
              <td class="member-cell">
                <div class="member-avatar">
                  {{ getInitials(member.studentFirstName, member.studentLastName) }}
                </div>
                <div class="member-info">
                  <span class="member-name">{{ member.studentFirstName }} {{ member.studentLastName }}</span>
                  <span class="member-email">{{ member.studentEmail }}</span>
                </div>
              </td>
              <td>
                <span class="club-badge">{{ member.clubName }}</span>
              </td>
              <td>
              <span class="status-badge" [class]="'status-' + member.status.toLowerCase()">
                {{ getStatusLabel(member.status) }}
              </span>
              </td>
              <td>{{ formatDate(member.startDate) }}</td>
              <td>{{ member.endDate ? formatDate(member.endDate) : '—' }}</td>
              <td>
                <div class="action-buttons">
                  <button class="action-btn view" (click)="viewMember(member)" title="Voir">
                    <i class="fas fa-eye"></i>
                  </button>
                  <button class="action-btn edit" (click)="editMember(member)" title="Modifier">
                    <i class="fas fa-edit"></i>
                  </button>
                  <button class="action-btn delete" (click)="deleteMember(member)" title="Supprimer">
                    <i class="fas fa-trash"></i>
                  </button>
                </div>
              </td>
            </tr>
            </tbody>
          </table>
        </div>

        <div *ngIf="members.length === 0" class="empty-state">
          <i class="fas fa-user-friends"></i>
          <p>Aucun membre trouvé</p>
        </div>

        <div *ngIf="members.length > 0" class="pagination">
          <button class="page-btn" [disabled]="currentPage === 0" (click)="previousPage()">
            <i class="fas fa-chevron-left"></i> Précédent
          </button>
          <span class="page-info">Page {{ currentPage + 1 }} sur {{ totalPages }}</span>
          <button class="page-btn" [disabled]="currentPage >= totalPages - 1" (click)="nextPage()">
            Suivant <i class="fas fa-chevron-right"></i>
          </button>
        </div>
      </div>

      <!-- Modal Modifier -->
      <div class="modal-backdrop" *ngIf="selectedMember && isEditing">
        <div class="modal">
          <h2>Modifier Membre</h2>
          <div class="form-group">
            <label>Prénom:</label>
            <input [(ngModel)]="selectedMember.studentFirstName" />
          </div>
          <div class="form-group">
            <label>Nom:</label>
            <input [(ngModel)]="selectedMember.studentLastName" />
          </div>
          <div class="form-group">
            <label>Email:</label>
            <input [(ngModel)]="selectedMember.studentEmail" />
          </div>
          <div class="modal-actions">
            <button (click)="closeForm()">Fermer</button>
            <button (click)="saveMember(selectedMember)">Enregistrer</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .members-page {
      max-width: 1400px;
      margin: 0 auto;
      padding: 2rem;
    }

    .page-header {
      margin-bottom: 2.5rem;
    }

    .page-header h1 {
      font-size: 2.5rem;
      font-weight: 700;
      color: var(--text);
      margin-bottom: 0.5rem;
    }

    .page-header .subtitle {
      color: var(--text-light);
      font-size: 1.1rem;
      display: flex;
      align-items: center;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .admin-badge {
      background: linear-gradient(135deg, var(--primary), var(--primary-dark));
      color: white;
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .club-badge-header {
      background: linear-gradient(135deg, var(--accent), var(--accent-dark));
      color: white;
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .debug-info {
      background: #f0f0f0;
      border: 1px solid #ccc;
      padding: 1rem;
      margin-bottom: 1rem;
      border-radius: 4px;
      font-family: monospace;
      font-size: 12px;
      white-space: pre-wrap;
    }

    .loading, .empty-state, .error-message {
      text-align: center;
      padding: 4rem 2rem;
      color: var(--text-light);
    }

    .loading i, .empty-state i, .error-message i {
      font-size: 3rem;
      margin-bottom: 1rem;
      color: var(--accent);
    }

    .error-message {
      background: rgba(255, 71, 87, 0.1);
      border-radius: var(--border-radius-lg);
      color: var(--danger);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1rem;
    }

    .error-message i {
      color: var(--danger);
    }

    .error-details {
      font-size: 0.9rem;
      color: #666;
      max-width: 600px;
      word-break: break-word;
    }

    .error-message .btn-retry, .error-message .btn-debug {
      padding: 0.75rem 1.25rem;
      border-radius: var(--border-radius);
      font-weight: 500;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      transition: var(--transition);
    }

    .error-message .btn-retry {
      background: var(--white);
      border: 2px solid var(--danger);
      color: var(--danger);
    }

    .error-message .btn-retry:hover {
      background: var(--danger);
      color: var(--white);
    }

    .error-message .btn-debug {
      background: var(--white);
      border: 2px solid var(--accent);
      color: var(--accent);
    }

    .error-message .btn-debug:hover {
      background: var(--accent);
      color: var(--white);
    }

    .table-container {
      background: var(--white);
      border-radius: var(--border-radius-lg);
      box-shadow: 0 4px 16px var(--shadow);
      overflow: hidden;
      overflow-x: auto;
    }

    .members-table {
      width: 100%;
      border-collapse: collapse;
    }

    .members-table thead {
      background: linear-gradient(135deg, var(--primary), var(--primary-dark));
    }

    .members-table thead th {
      padding: 1.25rem 1.5rem;
      text-align: left;
      color: var(--white);
      font-weight: 600;
      font-size: 0.85rem;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .members-table tbody tr {
      border-bottom: 1px solid var(--border);
      transition: var(--transition);
    }

    .members-table tbody tr:hover {
      background: rgba(135, 206, 235, 0.05);
    }

    .members-table tbody tr:nth-child(even) {
      background: rgba(0, 0, 0, 0.02);
    }

    .members-table tbody tr:nth-child(even):hover {
      background: rgba(135, 206, 235, 0.05);
    }

    .members-table tbody tr:last-child {
      border-bottom: none;
    }

    .members-table tbody td {
      padding: 1.25rem 1.5rem;
      color: var(--text);
      font-size: 0.95rem;
    }

    .member-cell {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .member-avatar {
      width: 45px;
      height: 45px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--accent), var(--accent-dark));
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--white);
      font-weight: 600;
      font-size: 0.9rem;
      flex-shrink: 0;
    }

    .member-info {
      display: flex;
      flex-direction: column;
    }

    .member-info .member-name {
      font-weight: 600;
      color: var(--text);
      margin-bottom: 0.25rem;
    }

    .member-info .member-email {
      font-size: 0.85rem;
      color: var(--text-light);
    }

    .club-badge {
      padding: 0.4rem 0.75rem;
      background: rgba(135, 206, 235, 0.1);
      color: var(--accent);
      border-radius: 20px;
      font-size: 0.85rem;
      font-weight: 500;
    }

    .status-badge {
      padding: 0.4rem 0.75rem;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      display: inline-block;
    }

    .status-active {
      background: rgba(46, 213, 115, 0.1);
      color: var(--success);
    }

    .status-pending_payment {
      background: rgba(255, 165, 2, 0.1);
      color: var(--warning);
    }

    .status-pending_validation {
      background: rgba(135, 206, 235, 0.1);
      color: var(--accent);
    }

    .status-rejected {
      background: rgba(255, 71, 87, 0.1);
      color: var(--danger);
    }

    .status-expired {
      background: rgba(107, 114, 128, 0.1);
      color: var(--text-light);
    }

    .action-buttons {
      display: flex;
      gap: 0.5rem;
    }

    .action-btn {
      width: 36px;
      height: 36px;
      border-radius: var(--border-radius);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: var(--transition);
      cursor: pointer;
      border: none;
    }

    .action-btn i {
      font-size: 0.9rem;
    }

    .action-btn.view {
      background: rgba(135, 206, 235, 0.1);
      color: var(--accent);
    }

    .action-btn.view:hover {
      background: var(--accent);
      color: var(--white);
      transform: scale(1.1);
    }

    .action-btn.edit {
      background: rgba(255, 165, 2, 0.1);
      color: var(--warning);
    }

    .action-btn.edit:hover {
      background: var(--warning);
      color: var(--white);
      transform: scale(1.1);
    }

    .action-btn.delete {
      background: rgba(255, 71, 87, 0.1);
      color: var(--danger);
    }

    .action-btn.delete:hover {
      background: var(--danger);
      color: var(--white);
      transform: scale(1.1);
    }

    .pagination {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 1rem;
      margin-top: 2rem;
      padding: 1.5rem;
      background: var(--white);
      border-radius: var(--border-radius-lg);
      box-shadow: 0 4px 16px var(--shadow);
    }

    .page-btn {
      padding: 0.75rem 1.5rem;
      background: linear-gradient(135deg, var(--accent), var(--accent-dark));
      color: var(--white);
      border-radius: var(--border-radius);
      font-weight: 500;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      transition: var(--transition);
      border: none;
      cursor: pointer;
    }

    .page-btn:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(135, 206, 235, 0.4);
    }

    .page-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .page-info {
      color: var(--text-light);
      font-weight: 500;
    }

    @media (max-width: 768px) {
      .members-page {
        padding: 1rem;
      }

      .table-container {
        overflow-x: auto;
      }
      .members-table {
        min-width: 800px;
      }
    }
  `]

})
export class MembersComponent implements OnInit {

  private readonly membershipService = inject(MembershipService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  members: MembershipResponse[] = [];
  loading = true;
  error = '';
  errorDetails = '';
  debugInfo = '';

  currentPage = 0;
  pageSize = 10;
  totalPages = 1;

  selectedMember: MembershipResponse | null = null;
  isEditing = false;

  userClubName = '';

  get isAdmin(): boolean {
    return this.authService.isAdmin();
  }

  get isLoading(): boolean {
    return this.loading;
  }

  ngOnInit(): void {
    console.log('🌍 Environment API URL:', environment.apiUrl);
    console.log('👤 User roles:', this.authService.getUserRoles());
    console.log('👑 Is admin:', this.isAdmin);
    this.loadMembers();
  }

  loadMembers(): void {
    this.loading = true;
    this.error = '';
    this.errorDetails = '';

    // Affiche les infos de débogage
    this.debugInfo = `API URL: ${environment.apiUrl}\nToken: ${localStorage.getItem('accessToken')?.substring(0, 20)}...\nIs Admin: ${this.isAdmin}`;

    const membersObservable = this.isAdmin
      ? this.membershipService.getAll()
      : this.membershipService.getMyClub();

    membersObservable.subscribe({
      next: (memberships) => {
        console.log('✅ Membres chargés:', memberships);
        this.members = memberships || [];

        if (!this.isAdmin && this.members.length > 0) {
          this.userClubName = this.members[0].clubName;
        }

        this.totalPages = Math.ceil(this.members.length / this.pageSize);
        this.loading = false;

        if (this.members.length === 0) {
          this.error = this.isAdmin
            ? 'Aucun membre trouvé'
            : 'Aucun membre dans votre club';
        }
      },
      error: (err) => {
        console.error('❌ Erreur complète:', err);
        this.error = this.isAdmin
          ? 'Impossible de charger tous les membres'
          : 'Impossible de charger les membres de votre club';

        // Détails de l'erreur
        this.errorDetails = `Status: ${err.status || 'inconnu'}\nMessage: ${err.message}\nURL: ${err.url || 'inconnue'}`;

        if (err.status === 0) {
          this.errorDetails += '\n\n🔴 Le serveur backend est inaccessible !\nVérifie que le backend tourne sur http://localhost:8081';
        } else if (err.status === 401) {
          this.errorDetails += '\n\n🔴 Non authentifié - Token invalide';
        } else if (err.status === 403) {
          this.errorDetails += '\n\n🔴 Accès interdit - Rôle insuffisant';
        } else if (err.status === 404) {
          this.errorDetails += '\n\n🔴 API non trouvée - L\'endpoint n\'existe pas';
        }

        this.loading = false;
      }
    });
  }

  testApiEndpoints(): void {
    console.log('🧪 Test des endpoints API...');
    const token = localStorage.getItem('accessToken');

    // Test avec fetch pour voir la réponse exacte
    fetch('/api/memberships', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
      .then(res => {
        console.log('📊 Status:', res.status);
        return res.text().then(text => {
          console.log('📦 Réponse:', text);
          this.errorDetails = `Status: ${res.status}\nRéponse: ${text.substring(0, 200)}`;
        });
      })
      .catch(err => {
        console.error('❌ Fetch error:', err);
        this.errorDetails = `Fetch error: ${err.message}`;
      });
  }

  // ===== Helpers =====
  getInitials(firstName: string, lastName: string) {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  }

  getStatusLabel(status: string) {
    const labels: Record<string, string> = {
      'ACTIVE': 'Actif',
      'PENDING_PAYMENT': 'Paiement en attente',
      'PENDING_VALIDATION': 'En attente',
      'REJECTED': 'Rejeté',
      'EXPIRED': 'Expiré'
    };
    return labels[status] || status;
  }

  formatDate(date: string) {
    return new Date(date).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  viewMember(member: MembershipResponse) {
    this.router.navigate(['/members', member.id]);
  }

  editMember(member: MembershipResponse) {
    this.selectedMember = { ...member };
    this.isEditing = true;
  }

  closeForm() {
    this.selectedMember = null;
    this.isEditing = false;
  }

  saveMember(member: MembershipResponse) {
    console.log('Update member later...', member);
    this.closeForm();
  }

  deleteMember(member: MembershipResponse) {
    if (!confirm(`Supprimer ${member.studentFirstName} ${member.studentLastName} ?`)) return;

    this.membershipService.delete(member.id).subscribe({
      next: () => {
        this.members = this.members.filter(m => m.id !== member.id);
        this.totalPages = Math.ceil(this.members.length / this.pageSize);
      },
      error: (err) => {
        console.error('Erreur suppression:', err);
        alert('Erreur lors de la suppression');
      }
    });
  }

  previousPage() {
    if (this.currentPage > 0) this.currentPage--;
  }

  nextPage() {
    if (this.currentPage < this.totalPages - 1) this.currentPage++;
  }

  get paginatedMembers() {
    return this.members.slice(
      this.currentPage * this.pageSize,
      (this.currentPage + 1) * this.pageSize
    );
  }

  trackById(index: number, item: MembershipResponse) {
    return item.id;
  }
}
