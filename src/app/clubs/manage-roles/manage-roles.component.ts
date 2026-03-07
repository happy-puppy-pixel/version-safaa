import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ExecutiveBoardService, BoardPositionRequest } from '../../core/services/executive-board.service';
import { MembershipService, MembershipResponse } from '../../core/services/membership.service';
import { ClubService } from '../../core/services/club.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-manage-roles',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="manage-roles-page">
      <div class="page-header">
        <div class="header-content">
          <div class="header-left">
            <h1>Gestion du bureau exécutif</h1>
            <p class="subtitle">{{ clubName }}</p>
          </div>
          <div class="header-actions">
            <button (click)="goToRoleManagement()" class="btn-switch-club" title="Changer de club">
              <i class="fas fa-exchange-alt"></i>
            </button>
            <a routerLink="/clubs/roles" class="back-link" title="Retour aux clubs">
              <i class="fas fa-arrow-left"></i>
              <span>Retour aux clubs</span>
            </a>
          </div>
        </div>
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
        <div class="roles-section">
          <h2>Membres actifs du bureau</h2>
          <div class="current-board">
            @if (currentBoard.length === 0) {
              <p class="empty">Aucun membre du bureau pour le moment</p>
            } @else {
              @for (position of currentBoard; track position.id) {
                <div class="board-position-card">
                  <div class="position-info">
                    <div class="position-header">
                      <h3>{{ getPositionLabel(position.position) }}</h3>
                      <span class="position-dates">
                        {{ formatDate(position.startDate) }} - {{ formatDate(position.endDate) }}
                      </span>
                    </div>
                    <div class="member-info">
                      <i class="fas fa-user"></i>
                      <div>
                        <div class="member-name">{{ position.studentName }}</div>
                        <div class="member-email">{{ position.studentEmail }}</div>
                      </div>
                    </div>
                  </div>
                  @if (position.isActive) {
                    <button class="btn-revoke" (click)="revokePosition(position.id)">
                      <i class="fas fa-times"></i>
                      <span>Révoquer</span>
                    </button>
                  }
                </div>
              }
            }
          </div>
        </div>

        <div class="assign-section">
          <h2>Attribuer un nouveau rôle</h2>
          <form (ngSubmit)="assignRole()" class="assign-form">
            <div class="form-row">
              <div class="form-group">
                <label>
                  <i class="fas fa-user-friends"></i>
                  Membre *
                </label>
                <select [(ngModel)]="selectedMemberId" name="member" required>
                  <option value="">Sélectionner un membre</option>
                  @for (member of activeMembers; track member.id) {
                    <option [value]="member.studentId">{{ member.studentFirstName }} {{ member.studentLastName }}</option>
                  }
                </select>
              </div>

              <div class="form-group">
                <label>
                  <i class="fas fa-briefcase"></i>
                  Poste *
                </label>
                <select [(ngModel)]="selectedPosition" name="position" required>
                  <option value="">Sélectionner un poste</option>
                  @for (pos of availablePositions; track pos.value) {
                    <option [value]="pos.value">{{ pos.label }}</option>
                  }
                </select>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>
                  <i class="fas fa-calendar-alt"></i>
                  Date de début *
                </label>
                <input 
                  type="date" 
                  [(ngModel)]="startDate" 
                  name="startDate" 
                  required 
                  [min]="getMinDate()"
                  (change)="validateDates()"
                />
              </div>

              <div class="form-group">
                <label>
                  <i class="fas fa-calendar-check"></i>
                  Date de fin *
                </label>
                <input 
                  type="date" 
                  [(ngModel)]="endDate" 
                  name="endDate" 
                  required 
                  [min]="startDate || getMinDate()"
                  (change)="validateDates()"
                />
              </div>
            </div>

            @if (assignError) {
              <div class="error-message">
                <i class="fas fa-exclamation-circle"></i>
                <span>{{ assignError }}</span>
              </div>
            }

            <div class="form-actions">
              <button type="button" class="btn-cancel" (click)="resetForm()">Annuler</button>
              <button type="submit" class="btn-assign" [disabled]="assigning">
                @if (assigning) {
                  <i class="fas fa-spinner fa-spin"></i>
                  <span>Attribution...</span>
                } @else {
                  <i class="fas fa-check"></i>
                  <span>Attribuer le rôle</span>
                }
              </button>
            </div>
          </form>
        </div>
      }
    </div>
  `,
  styles: [`
    .manage-roles-page {
      max-width: 1200px;
    }

    .page-header {
      margin-bottom: 2.5rem;
      
      .header-content {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 2rem;
        flex-wrap: wrap;
      }

      .header-left {
        flex: 1;
        
        h1 {
          font-size: 2.5rem;
          font-weight: 700;
          color: var(--text);
          margin-bottom: 0.5rem;
        }
        
        .subtitle {
          color: var(--text-light);
          font-size: 1.1rem;
          margin-bottom: 0;
        }
      }

      .header-actions {
        display: flex;
        gap: 1rem;
        align-items: center;
        flex-shrink: 0;
      }

      .btn-switch-club {
        display: flex;
        align-items: center;
        justify-content: center;
        background: linear-gradient(135deg, var(--accent), var(--accent-dark));
        color: var(--white);
        border: none;
        padding: 0.75rem;
        border-radius: 50%;
        width: 45px;
        height: 45px;
        font-weight: 600;
        cursor: pointer;
        transition: var(--transition);
        font-family: inherit;
        text-decoration: none;

        &:hover {
          transform: translateY(-2px) rotate(180deg);
          box-shadow: 0 4px 12px rgba(255, 105, 180, 0.4);
        }

        i {
          font-size: 1rem;
        }
      }

      .back-link {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        color: var(--accent);
        text-decoration: none;
        font-weight: 500;
        transition: var(--transition);
        padding: 0.75rem 1.25rem;
        border: 2px solid var(--accent);
        border-radius: var(--border-radius);
        
        &:hover {
          color: var(--accent-dark);
          border-color: var(--accent-dark);
          transform: translateY(-2px);
        }

        span {
          font-weight: 600;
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

    .roles-section,
    .assign-section {
      background: var(--white);
      border-radius: var(--border-radius-lg);
      box-shadow: 0 4px 16px var(--shadow);
      padding: 2rem;
      margin-bottom: 2rem;
      
      h2 {
        font-size: 1.75rem;
        font-weight: 600;
        color: var(--text);
        margin-bottom: 1.5rem;
      }
    }

    .current-board {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .board-position-card {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1.5rem;
      border: 2px solid var(--border);
      border-radius: var(--border-radius);
      transition: var(--transition);
      
      &:hover {
        border-color: var(--accent);
        box-shadow: 0 4px 12px var(--shadow);
      }
    }

    .position-info {
      flex: 1;
    }

    .position-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
      flex-wrap: wrap;
      gap: 1rem;
      
      h3 {
        font-size: 1.25rem;
        font-weight: 600;
        color: var(--text);
        margin: 0;
      }

      .position-dates {
        color: var(--text-light);
        font-size: 0.9rem;
      }
    }

    .member-info {
      display: flex;
      align-items: center;
      gap: 1rem;
      
      i {
        color: var(--accent);
        font-size: 1.5rem;
      }

      .member-name {
        font-weight: 600;
        color: var(--text);
      }

      .member-email {
        color: var(--text-light);
        font-size: 0.9rem;
      }
    }

    .btn-revoke {
      padding: 0.75rem 1.5rem;
      background: transparent;
      border: 2px solid var(--danger);
      color: var(--danger);
      border-radius: var(--border-radius);
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      cursor: pointer;
      transition: var(--transition);
      
      &:hover {
        background: var(--danger);
        color: var(--white);
      }
    }

    .assign-form {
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
      
      select,
      input[type="date"] {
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
      }
    }

    .form-actions {
      display: flex;
      gap: 1rem;
      justify-content: flex-end;
      margin-top: 1rem;
    }

    .btn-cancel,
    .btn-assign {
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

    .btn-assign {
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

    .empty {
      text-align: center;
      color: var(--text-light);
      padding: 2rem;
    }

    @media (max-width: 768px) {
      .page-header {
        .header-content {
          flex-direction: column;
          align-items: stretch;
          gap: 1rem;
        }

        .header-actions {
          justify-content: center;
          flex-wrap: wrap;
        }

        .btn-switch-club,
        .back-link {
          flex: 1;
          min-width: 140px;
          justify-content: center;
        }

        .btn-switch-club {
          width: auto;
          height: auto;
          border-radius: var(--border-radius);
          padding: 0.75rem 1.25rem;
          gap: 0.5rem;

          i {
            margin-right: 0.25rem;
          }

          &:hover {
            transform: translateY(-2px);
          }
        }
      }

      .form-row {
        grid-template-columns: 1fr;
      }
      
      .board-position-card {
        flex-direction: column;
        align-items: flex-start;
        gap: 1rem;
      }
    }
  `]
})
export class ManageRolesComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly boardService = inject(ExecutiveBoardService);
  private readonly membershipService = inject(MembershipService);
  private readonly clubService = inject(ClubService);
  readonly auth = inject(AuthService);

  clubId: number = 0;
  clubName = '';
  loading = true;
  error = '';
  currentBoard: any[] = [];
  activeMembers: MembershipResponse[] = [];
  selectedMemberId: number | null = null;
  selectedPosition: string = '';
  startDate = '';
  endDate = '';
  assigning = false;
  assignError = '';

  availablePositions = [
    { value: 'PRESIDENT', label: 'Président' },
    { value: 'VICE_PRESIDENT', label: 'Vice-Président' },
    { value: 'SECRETARY', label: 'Secrétaire' },
    { value: 'TREASURER', label: 'Trésorier' },
    { value: 'HR_MANAGER', label: 'Responsable RH' },
    { value: 'MEDIA_MANAGER', label: 'Responsable Médias' },
    { value: 'EVENT_MANAGER', label: 'Responsable Événementiel' }
  ];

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
        this.loadBoardMembers();
        this.loadActiveMembers();
      },
      error: (e) => {
        this.loading = false;
        this.error = 'Erreur lors du chargement du club';
      }
    });
  }

  loadBoardMembers(): void {
    this.boardService.getByClub(this.clubId).subscribe({
      next: (board) => {
        this.currentBoard = board || [];
        this.loading = false;
      },
      error: (e) => {
        console.error('Error loading board members:', e);
        this.currentBoard = [];
        if (e.status !== 500 && e.status !== 404) {
          this.error = 'Erreur lors du chargement des membres du bureau';
        }
        this.loading = false;
      }
    });
  }

  loadActiveMembers(): void {
    this.membershipService.getByClub(this.clubId).subscribe({
      next: (members) => {
        this.activeMembers = (members || []).filter(m => m.status === 'ACTIVE');
      },
      error: (e) => {
        console.error('Error loading active members:', e);
        this.activeMembers = [];
      }
    });
  }

  assignRole(): void {
    // Validation des champs
    if (!this.selectedMemberId || !this.selectedPosition || !this.startDate || !this.endDate) {
      this.assignError = 'Veuillez remplir tous les champs obligatoires';
      return;
    }

    // Validation et formatage des dates
    const start = new Date(this.startDate);
    const end = new Date(this.endDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Validation que les dates sont valides
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      this.assignError = 'Veuillez entrer des dates valides';
      return;
    }

    // Validation que la date de début n'est pas dans le passé
    if (start < today) {
      this.assignError = 'La date de début ne peut pas être dans le passé';
      return;
    }

    // Validation que la date de fin est supérieure à la date de début
    if (end <= start) {
      this.assignError = 'La date de fin doit être supérieure à la date de début';
      return;
    }

    this.assigning = true;
    this.assignError = '';

    // Formatage des dates au format ISO (yyyy-MM-dd) pour le backend
    const formattedStartDate = this.formatDateForBackend(this.startDate);
    const formattedEndDate = this.formatDateForBackend(this.endDate);

    const request: BoardPositionRequest = {
      clubId: this.clubId,
      studentId: this.selectedMemberId,
      position: this.selectedPosition as any,
      startDate: formattedStartDate,
      endDate: formattedEndDate
    };

    console.log('🔍 Requête d\'attribution de rôle:', request);

    this.boardService.assignRole(request).subscribe({
      next: (response) => {
        console.log('✅ Rôle attribué avec succès:', response);
        this.resetForm();
        this.loadBoardMembers();
        this.loadActiveMembers();
        this.assigning = false;
        alert('Rôle attribué avec succès !');
      },
      error: (e) => {
        console.error('❌ Erreur lors de l\'attribution du rôle:', e);
        this.assigning = false;
        
        if (e.status === 400) {
          // Erreur de validation - afficher les détails spécifiques
          const errorDetails = e.error?.errors || e.error?.message || e.error;
          if (typeof errorDetails === 'object' && errorDetails !== null) {
            // Si c'est un objet d'erreurs de validation
            const errorMessages = Object.entries(errorDetails)
              .map(([field, messages]) => {
                const fieldMessages = Array.isArray(messages) ? messages : [messages];
                return `${field}: ${fieldMessages.join(', ')}`;
              });
            this.assignError = `Erreur de validation: ${errorMessages.join(' | ')}`;
          } else {
            this.assignError = `Erreur de validation: ${errorDetails}`;
          }
        } else if (e.status === 404) {
          this.assignError = 'Endpoint non trouvé. Veuillez vérifier que le backend implémente bien /api/executive-board/assign';
        } else if (e.status === 500) {
          this.assignError = 'Erreur serveur. Contactez l\'administrateur système.';
        } else {
          this.assignError = e.error?.message || `Erreur lors de l'attribution du rôle (code: ${e.status || 'INCONNU'})`;
        }
      }
    });
  }

  private formatDateForBackend(dateString: string): string {
    // S'assurer que la date est au format yyyy-MM-dd
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  getMinDate(): string {
    // Retourner la date d'aujourd'hui au format yyyy-MM-dd
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  validateDates(): void {
    // Effacer l'erreur quand l'utilisateur modifie les dates
    if (this.assignError && this.assignError.includes('date')) {
      this.assignError = '';
    }

    // Validation en temps réel si les deux dates sont renseignées
    if (this.startDate && this.endDate) {
      const start = new Date(this.startDate);
      const end = new Date(this.endDate);

      if (!isNaN(start.getTime()) && !isNaN(end.getTime()) && end <= start) {
        this.assignError = 'La date de fin doit être supérieure à la date de début';
      }
    }
  }

  revokePosition(positionId: number): void {
    if (!confirm('Voulez-vous vraiment révoquer ce membre du bureau ?')) return;
    
    this.boardService.revoke(positionId).subscribe({
      next: () => {
        this.loadBoardMembers();
        alert('Membre révoqué avec succès');
      },
      error: (e) => {
        alert('Erreur: ' + (e.error?.message || 'Erreur inconnue'));
      }
    });
  }

  resetForm(): void {
    this.selectedMemberId = null;
    this.selectedPosition = '';
    this.startDate = '';
    this.endDate = '';
    this.assignError = '';
  }

  goToRoleManagement(): void {
    this.router.navigate(['/clubs/roles']);
  }

  getPositionLabel(position: string): string {
    const pos = this.availablePositions.find(p => p.value === position);
    return pos?.label || position;
  }

  formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('fr-FR');
  }
}
