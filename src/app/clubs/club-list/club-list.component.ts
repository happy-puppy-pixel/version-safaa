import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ClubService, ClubResponse } from '../../core/services/club.service';
import { MembershipService } from '../../core/services/membership.service';
import { AuthService } from '../../core/services/auth.service';
import { MembershipRequestService, MembershipRequestDTO } from '../../core/services/membership-request.service';

@Component({
  selector: 'app-club-list',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule],
  template: `
    <div class="clubs-page">
      <div class="page-header">
        <div class="header-content">
          <div>
            <h1>Clubs ESTN</h1>
            <p class="subtitle">Découvrez nos clubs étudiants actifs</p>
          </div>
          @if (auth.isLoggedIn() && !auth.isAdmin()) {
            <a routerLink="/clubs/propose" class="btn-propose">
              <i class="fas fa-plus"></i>
              <span>Proposer un club</span>
            </a>
          }
        </div>
      </div>

      @if (loading) {
        <div class="loading">
          <i class="fas fa-spinner fa-spin"></i>
          <p>Chargement des clubs...</p>
        </div>
      }

      @if (error) {
        <div class="error-message">
          <i class="fas fa-exclamation-circle"></i>
          <p>{{ error }}</p>
        </div>
      }

      <div class="clubs-grid">
        @for (club of clubs; track club.id) {
          <div class="club-card">
            <div class="club-logo">
              <img [src]="getClubImage(club.name)" [alt]="club.name" class="club-logo-img" />
              <div class="club-overlay">
                <div class="club-category">{{ club.category || 'Club Étudiant' }}</div>
              </div>
            </div>
            
            <div class="club-content">
              <div class="club-header">
                <h3>{{ club.name }}</h3>
                <span class="status-badge" [class.active]="club.status === 'ACTIVE'">
                  {{ club.status === 'ACTIVE' ? 'Actif' : club.status }}
                </span>
              </div>
              
              <p class="club-description">{{ club.description }}</p>
              
              <div class="club-stats">
                <div class="stat-item">
                  <i class="fas fa-user-friends"></i>
                  <span>{{ club.memberCount || 0 }} membres</span>
                </div>
                <div class="stat-item">
                  <i class="fas fa-calendar"></i>
                  <span>Créé en {{ club.createdAt ? (club.createdAt | date:'yyyy') : '2024' }}</span>
                </div>
                <div class="stat-item">
                  <i class="fas fa-trophy"></i>
                  <span>{{ club.upcomingEvents || 5 }} événements</span>
                </div>
              </div>
              
              <div class="club-actions">
                <a [routerLink]="['/clubs', club.id]" class="btn-primary">
                  <i class="fas fa-eye"></i>
                  <span>Voir détails</span>
                </a>
                <button class="btn-outline" (click)="openJoinModal(club)" type="button">
                  <i class="fas fa-user-plus"></i>
                  <span>+ REJOINDRE</span>
                </button>
              </div>
            </div>
          </div>
        }
      </div>

      @if (!loading && clubs.length === 0 && error) {
        <div class="error-message">
          <i class="fas fa-exclamation-circle"></i>
          <p>{{ error }}</p>
        </div>
      }
      
      @if (joinMessage) {
        <div class="join-success">
          <i class="fas fa-check-circle"></i>
          <span>{{ joinMessage }}</span>
        </div>
      }

      @if (!loading && clubs.length === 0 && !error) {
        <div class="empty-state">
          <i class="fas fa-users"></i>
          <p>Aucun club disponible pour le moment</p>
        </div>
      }

      <!-- Membership Request Modal -->
      @if (showJoinModal) {
        <div class="modal-overlay" (click)="closeJoinModal()">
          <div class="modal-box" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <h3>Rejoindre {{ selectedClub?.name }}</h3>
              <button (click)="closeJoinModal()">✕</button>
            </div>

            <form [formGroup]="joinForm" (ngSubmit)="submitJoinRequest()">
              <div class="form-group">
                <label>Nom complet *</label>
                <input formControlName="fullName" type="text" placeholder="Votre nom complet" />
              </div>
              <div class="form-group">
                <label>Email *</label>
                <input formControlName="email" type="email" placeholder="votre@email.com" />
              </div>
              <div class="form-group">
                <label>Téléphone *</label>
                <input formControlName="phone" type="tel" placeholder="06XXXXXXXX" />
              </div>
              <div class="form-group">
                <label>N° Étudiant / CNE *</label>
                <input formControlName="studentId" type="text" placeholder="CNE ou N° étudiant" />
              </div>
              <div class="form-group">
                <label>Message / Motivation (optionnel)</label>
                <textarea formControlName="motivation" rows="3"
                          placeholder="Pourquoi voulez-vous rejoindre ce club ?"></textarea>
              </div>

              <div class="modal-actions">
                <button type="button" class="btn-cancel" (click)="closeJoinModal()">Annuler</button>
                <button type="submit" class="btn-submit" [disabled]="joinForm.invalid || submitting">
                  {{ submitting ? 'Envoi...' : 'Envoyer la demande' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .clubs-page {
      width: 100%;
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

      .btn-propose {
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

    .clubs-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 2rem;
    }

    .club-card {
      background: var(--white);
      border-radius: var(--border-radius-lg);
      box-shadow: 0 4px 16px var(--shadow);
      overflow: hidden;
      transition: var(--transition);
      display: flex;
      flex-direction: column;
      
      &:hover {
        transform: translateY(-10px);
        box-shadow: 0 12px 32px var(--shadow-hover);
      }
    }

    .club-logo {
      width: 100%;
      height: 120px;
      background: linear-gradient(135deg, var(--accent), var(--accent-dark));
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      position: relative;
      
      i {
        font-size: 3.5rem;
        color: var(--white);
      }
    }

    .club-overlay {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: linear-gradient(to bottom, rgba(0,0,0,0.7), transparent);
      display: flex;
      align-items: flex-start;
      padding: 1rem;
    }

    .club-category {
      background: rgba(255,255,255,0.9);
      color: var(--accent);
      padding: 0.4rem 0.8rem;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .club-logo-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .club-content {
      padding: 1.75rem;
      flex: 1;
      display: flex;
      flex-direction: column;
    }

    .club-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1rem;
      
      h3 {
        font-size: 1.5rem;
        font-weight: 600;
        color: var(--text);
        margin: 0;
        flex: 1;
      }
    }

    .status-badge {
      padding: 0.4rem 0.75rem;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      background: rgba(255, 165, 2, 0.1);
      color: var(--warning);
      
      &.active {
        background: rgba(46, 213, 115, 0.1);
        color: var(--success);
      }
    }

    .club-description {
      color: var(--text-light);
      line-height: 1.6;
      margin-bottom: 1.5rem;
      flex: 1;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .club-stats {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1rem;
      margin-bottom: 1.5rem;
      padding-top: 1rem;
      border-top: 1px solid var(--border);
    }

    .stat-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      color: var(--text-light);
      font-size: 0.9rem;
      
      i {
        color: var(--accent);
      }
    }

    .club-actions {
      display: flex;
      gap: 0.75rem;
    }

    .btn-primary,
    .btn-outline {
      flex: 1;
      padding: 0.75rem 1rem;
      border-radius: var(--border-radius);
      font-weight: 500;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      transition: var(--transition);
      font-size: 0.95rem;
      cursor: pointer;
      border: none;
      font-family: inherit;
    }

    .btn-primary {
      background: linear-gradient(135deg, var(--accent), var(--accent-dark));
      color: var(--white);
      
      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(135, 206, 235, 0.4);
      }
    }

    .btn-outline {
      background: transparent;
      border: 2px solid var(--border);
      color: var(--text);
      
      &:hover {
        border-color: var(--accent);
        color: var(--accent);
        transform: translateY(-2px);
      }
    }

    .join-success {
      padding: 1rem 1.5rem;
      background: rgba(46, 213, 115, 0.1);
      border-radius: var(--border-radius);
      color: var(--success);
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 1.5rem;
      i { font-size: 1.25rem; }
    }

    .modal-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      padding: 1rem;
    }

    .modal-box {
      background: white;
      border-radius: 20px;
      width: 100%;
      max-width: 500px;
      padding: 2rem;
      max-height: 90vh;
      overflow-y: auto;
      box-shadow: 0 20px 60px rgba(0,0,0,0.3);
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
    }

    .modal-header h3 {
      font-size: 1.3rem;
      font-weight: 700;
      margin: 0;
    }

    .modal-header button {
      background: none;
      border: none;
      font-size: 1.5rem;
      cursor: pointer;
      color: var(--text-light);
      padding: 0.5rem;
      border-radius: 50%;
      transition: var(--transition);
    }

    .modal-header button:hover {
      background: var(--border);
      color: var(--text);
    }

    .form-group {
      margin-bottom: 1rem;
    }

    .form-group label {
      display: block;
      font-weight: 600;
      margin-bottom: 0.4rem;
      font-size: 0.9rem;
      color: var(--text);
    }

    .form-group input,
    .form-group textarea {
      width: 100%;
      padding: 0.75rem 1rem;
      border: 2px solid #e5e7eb;
      border-radius: 10px;
      outline: none;
      font-family: inherit;
      transition: border-color 0.2s;
      box-sizing: border-box;
      font-size: 0.95rem;
    }

    .form-group input:focus,
    .form-group textarea:focus {
      border-color: #4299e1;
    }

    .form-group input.ng-invalid.ng-touched,
    .form-group textarea.ng-invalid.ng-touched {
      border-color: var(--danger);
    }

    .modal-actions {
      display: flex;
      gap: 1rem;
      justify-content: flex-end;
      margin-top: 1.5rem;
    }

    .btn-cancel {
      padding: 0.75rem 1.5rem;
      border: 2px solid #e5e7eb;
      background: white;
      border-radius: 10px;
      cursor: pointer;
      font-weight: 600;
      transition: var(--transition);
    }

    .btn-cancel:hover {
      border-color: var(--border);
      background: var(--border-light);
    }

    .btn-submit {
      padding: 0.75rem 1.5rem;
      background: #4299e1;
      color: white;
      border: none;
      border-radius: 10px;
      cursor: pointer;
      font-weight: 700;
      transition: var(--transition);
    }

    .btn-submit:hover:not(:disabled) {
      background: #3182ce;
      transform: translateY(-1px);
    }

    .btn-submit:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    @media (max-width: 768px) {
      .clubs-grid {
        grid-template-columns: 1fr;
      }

      .club-stats {
        grid-template-columns: 1fr;
        gap: 0.75rem;
      }
    }

    @media (max-width: 1024px) {
      .clubs-grid {
        grid-template-columns: repeat(2, 1fr);
        gap: 1.5rem;
      }

      .club-stats {
        grid-template-columns: repeat(3, 1fr);
        gap: 0.75rem;
      }
    }
  `]
})
export class ClubListComponent implements OnInit {
  private readonly clubService = inject(ClubService);
  private readonly membershipService = inject(MembershipService);
  private readonly membershipRequestService = inject(MembershipRequestService);
  private readonly fb = inject(FormBuilder);
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  clubs: ClubResponse[] = [];
  loading = true;
  error = '';
  joinMessage = '';

  // Modal properties
  showJoinModal = false;
  selectedClub: ClubResponse | null = null;
  joinForm!: FormGroup;
  submitting = false;

  ngOnInit(): void {
    this.loadClubs();
    this.initializeForm();
  }

  private initializeForm(): void {
    this.joinForm = this.fb.group({
      fullName: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required]],
      studentId: ['', [Validators.required]],
      motivation: ['']
    });
  }

  private loadClubs(): void {
    this.loading = true;
    this.error = '';
    
    this.clubService.getAll().subscribe({
      next: (data) => {
        // Filter to show only the 4 specified clubs: WEBEST, ENACTUS, ELITE, FEYSA
        this.clubs = (data || []).filter(club => 
          ['WEBEST', 'ENACTUS', 'ELITE', 'FEYSA'].includes(club.name?.toUpperCase())
        );
        this.loading = false;
        if (this.clubs.length === 0) {
          this.error = 'Aucun club disponible pour le moment';
        }
      },
      error: (e) => {
        console.error('Error loading clubs:', e);
        if (e.status === 0) {
          this.error = 'Impossible de charger les clubs. Vérifiez que le backend est démarré sur http://localhost:8081';
        } else if (e.status === 401 || e.status === 403) {
          this.error = 'Vous devez être connecté pour voir les clubs';
        } else {
          this.error = `Erreur lors du chargement des clubs (code: ${e.status || 'UNKNOWN'})`;
        }
        this.loading = false;
      }
    });
  }

  joiningClubId: number | null = null;

  openJoinModal(club: ClubResponse): void {
    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/auth/login']);
      return;
    }

    this.selectedClub = club;
    this.showJoinModal = true;
    this.error = '';
    this.joinMessage = '';

    // Pre-fill form with user data if available
    const currentUser = this.auth.getCurrentUserData();
    if (currentUser) {
      this.joinForm.patchValue({
        fullName: `${currentUser.firstName} ${currentUser.lastName}`,
        email: currentUser.email,
        studentId: currentUser.studentId || ''
      });
    }
  }

  closeJoinModal(): void {
    this.showJoinModal = false;
    this.selectedClub = null;
    this.joinForm.reset();
  }

  submitJoinRequest(): void {
    if (this.joinForm.invalid || !this.selectedClub) {
      return;
    }

    this.submitting = true;
    this.error = '';
    this.joinMessage = '';

    const formData = this.joinForm.value;
    const request: MembershipRequestDTO = {
      clubId: Number(this.selectedClub.id),
      clubName: this.selectedClub.name,
      fullName: formData.fullName,
      email: formData.email,
      phone: formData.phone,
      studentId: formData.studentId,
      motivation: formData.motivation
    };

    this.membershipRequestService.submit(request).subscribe({
      next: () => {
        this.joinMessage = 'Votre demande a été envoyée avec succès !';
        this.submitting = false;
        this.closeJoinModal();
        setTimeout(() => { this.joinMessage = ''; }, 5000);
      },
      error: (e) => {
        this.submitting = false;
        const msg = e.error?.message || e.error?.error || e.message;
        if (e.status === 409 || (msg && msg.toLowerCase().includes('already'))) {
          this.error = 'Vous avez déjà une demande en cours pour ce club';
        } else if (e.status === 401 || e.status === 403) {
          this.error = 'Session expirée. Veuillez vous reconnecter.';
          this.router.navigate(['/auth/login']);
        } else if (e.status === 0) {
          this.error = 'Impossible de contacter le serveur. Vérifiez que le backend est démarré.';
        } else {
          this.error = msg || 'Erreur lors de l\'envoi de la demande';
        }
        setTimeout(() => { this.error = ''; }, 5000);
      }
    });
  }

  getClubImage(clubName: string): string {
    switch(clubName?.toLowerCase()) {
      case 'webest':
        return '/assets/webest .jpeg';
      case 'enactus':
        return '/assets/enactus 1.jpeg';
      case 'feysa':
        return '/assets/Aya Hamdaoui Faysa.png';
      case 'elite':
        return '/assets/Haytam Maalmin Elite.jpeg';
      default:
        return '/assets/default-club.jpg';
    }
  }
}
