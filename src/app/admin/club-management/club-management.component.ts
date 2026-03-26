import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ClubService, ClubResponse } from '../../core/services/club.service';

@Component({
  selector: 'app-club-management',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="club-management">
      <div class="page-header">
        <button class="btn-back" (click)="goBack()">
          <i class="fas fa-arrow-left"></i>
          <span>Retour</span>
        </button>
        <h1>Gestion des Clubs</h1>
        <button class="btn-create" (click)="openCreateModal()">
          <i class="fas fa-plus"></i>
          <span>Créer un club</span>
        </button>
      </div>

      <div class="toolbar">
        <div class="search-bar">
          <input
            type="text"
            placeholder="Rechercher un club..."
            [(ngModel)]="searchQuery"
            (input)="searchClubs()"
          >
        </div>
        <div class="filter-bar">
          <select [(ngModel)]="statusFilter" (change)="filterClubs()">
            <option value="">Tous les statuts</option>
            <option value="ACTIVE">Actifs</option>
            <option value="PENDING_VALIDATION">En attente</option>
            <option value="INACTIVE">Inactifs</option>
          </select>
        </div>
      </div>

      <div class="clubs-container">
        <div class="clubs-grid">
          @for (club of filteredClubs; track club.id) {
            <div class="club-card">
              <div class="club-header">
                <div class="club-logo">
                  <img [src]="getClubLogo(club.name)" [alt]="club.name" class="club-logo-img" />
                </div>
                <div class="club-info">
                  <h3>{{ club.name }}</h3>
                  <span class="status-badge" [class]="club.status.toLowerCase()">
                    {{ getStatusLabel(club.status) }}
                  </span>
                </div>
              </div>
              <div class="club-body">
                <p class="description">{{ club.description }}</p>
              </div>
              <div class="club-actions">
                <button class="btn-primary" (click)="viewClub(club)" title="Voir">
                  <i class="fas fa-eye"></i>
                  <span>Voir</span>
                </button>
                <button class="btn-status" (click)="toggleClubStatus(club)"
                        [title]="club.status === 'ACTIVE' ? 'Désactiver' : 'Activer'"
                        [class]="club.status === 'ACTIVE' ? 'btn-active' : 'btn-inactive'">
                  <i class="fas" [class.fa-toggle-on]="club.status === 'ACTIVE'"
                              [class.fa-toggle-off]="club.status !== 'ACTIVE'"></i>
                  <span>{{ club.status === 'ACTIVE' ? 'Actif' : 'Inactif' }}</span>
                </button>
                <button class="btn-danger" (click)="deleteClub(club)" title="Supprimer">
                  <i class="fas fa-trash"></i>
                  <span>Supprimer</span>
                </button>
              </div>
            </div>
          }
          @if (filteredClubs.length === 0 && !loading) {
            <p style="color:#999;text-align:center;grid-column:1/-1;padding:2rem">Aucun club trouvé.</p>
          }
        </div>
      </div>

      <!-- Modal de création de club -->
      @if (showCreateModal) {
        <div class="modal-overlay" (click)="closeCreateModal()">
          <div class="modal-content" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <h3>Créer un nouveau club</h3>
              <button class="btn-close" (click)="closeCreateModal()">
                <i class="fas fa-times"></i>
              </button>
            </div>
            <div class="modal-body">
              <form (ngSubmit)="createClub()">
                <div class="form-group">
                  <label>Nom du club *</label>
                  <input
                    type="text"
                    [(ngModel)]="newClub.name"
                    name="name"
                    required
                    placeholder="Ex: WEBEST, ENACTUS..."
                  >
                </div>
                <div class="form-group">
                  <label>Description *</label>
                  <textarea
                    [(ngModel)]="newClub.description"
                    name="description"
                    required
                    rows="4"
                    placeholder="Décrivez le club en quelques mots..."
                  ></textarea>
                </div>
                <div class="form-actions">
                  <button type="button" class="btn-secondary" (click)="closeCreateModal()">
                    Annuler
                  </button>
                  <button type="submit" class="btn-primary" [disabled]="creating">
                    @if (creating) {
                      <i class="fas fa-spinner fa-spin"></i>
                      <span>Création...</span>
                    } @else {
                      <i class="fas fa-check"></i>
                      <span>Créer le club</span>
                    }
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .club-management {
      max-width: 1400px;
      margin: 0 auto;
      padding: 1rem 2rem;
      background: #f8f9fa;
      min-height: 100vh;
    }
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
    }
    .page-header h1 {
      margin: 0;
      font-size: 2.5rem;
      font-weight: 700;
      background: linear-gradient(135deg, var(--primary), var(--primary-dark));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    .btn-create {
      background: linear-gradient(135deg, var(--primary), var(--primary-dark));
      color: white;
      border: none;
      border-radius: 12px;
      padding: 0.875rem 1.5rem;
      font-weight: 600;
      font-size: 1rem;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      box-shadow: 0 4px 16px rgba(135, 206, 235, 0.3);
    }
    .btn-create:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(135, 206, 235, 0.4); }

    .btn-back {
      background: transparent;
      color: var(--primary, #87CEEB);
      border: 2px solid var(--primary, #87CEEB);
      border-radius: 12px;
      padding: 0.6rem 1.2rem;
      font-weight: 600;
      font-size: 0.95rem;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      transition: all 0.3s ease;
    }
    .btn-back:hover {
      background: var(--primary, #87CEEB);
      color: white;
      transform: translateX(-3px);
    }
    .toolbar {
      display: flex;
      gap: 1rem;
      margin-bottom: 2rem;
      padding: 1rem;
      background: white;
      border-radius: 16px;
      box-shadow: 0 4px 16px rgba(0,0,0,0.06);
    }
    .search-bar { flex: 2; }
    .search-bar input {
      width: 100%;
      padding: 0.875rem 1.25rem;
      border: 2px solid rgba(135, 206, 235, 0.2);
      border-radius: 12px;
      font-size: 1rem;
      transition: all 0.3s ease;
    }
    .search-bar input:focus { outline: none; border-color: var(--primary); }
    .filter-bar select {
      padding: 0.875rem 1.25rem;
      border: 2px solid rgba(135, 206, 235, 0.2);
      border-radius: 12px;
      min-width: 200px;
      font-size: 1rem;
      background: white;
    }
    .clubs-container { width: 100%; display: flex; justify-content: center; }
    .clubs-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
      gap: 2rem;
      max-width: 1200px;
      width: 100%;
    }
    .club-card {
      background: white;
      border-radius: 20px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.08);
      overflow: hidden;
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      border: 1px solid rgba(135, 206, 235, 0.1);
    }
    .club-card:hover { transform: translateY(-12px); box-shadow: 0 16px 48px rgba(0,0,0,0.12); border-color: var(--primary); }
    .club-header {
      padding: 1.5rem;
      background: linear-gradient(135deg, var(--primary), var(--primary-dark));
      color: white;
      display: flex;
      align-items: center;
      gap: 1rem;
    }
    .club-logo { width: 60px; height: 60px; border-radius: 12px; overflow: hidden; background: white; display: flex; align-items: center; justify-content: center; }
    .club-logo-img { width: 100%; height: 100%; object-fit: cover; }
    .club-info { flex: 1; display: flex; flex-direction: column; justify-content: center; }
    .club-info h3 { margin: 0; font-size: 1.4rem; font-weight: 700; text-align: center; }
    .status-badge {
      padding: 0.4rem 0.8rem;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      background: rgba(255,255,255,0.2);
      border: 1px solid rgba(255,255,255,0.3);
    }
    .club-body { padding: 1.5rem; }
    .description { color: #666; line-height: 1.6; font-size: 1rem; text-align: center; }
    .club-actions {
      display: flex;
      padding: 1.5rem;
      gap: 1rem;
      background: rgba(248, 249, 250, 0.5);
      border-top: 1px solid rgba(0,0,0,0.08);
    }
    .btn-primary, .btn-status, .btn-danger {
      flex: 1; padding: 0.75rem 1rem; border: none; border-radius: 12px;
      font-weight: 600; font-size: 0.9rem; cursor: pointer;
      display: flex; align-items: center; justify-content: center; gap: 0.5rem;
      transition: all 0.3s ease;
    }
    .btn-primary { background: linear-gradient(135deg, var(--primary), var(--primary-dark)); color: white; }
    .btn-primary:hover { transform: translateY(-2px); }
    .btn-status { background: linear-gradient(135deg, #28a745, #20c997); color: white; }
    .btn-status.btn-active { background: linear-gradient(135deg, #28a745, #20c997); }
    .btn-status.btn-inactive { background: linear-gradient(135deg, #6c757d, #495057); }
    .btn-status:hover { transform: translateY(-2px); }
    .btn-danger { background: linear-gradient(135deg, #dc3545, #c82333); color: white; }
    .btn-danger:hover { transform: translateY(-2px); }
    .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 2rem; }
    .modal-content { background: white; border-radius: 20px; box-shadow: 0 16px 48px rgba(0,0,0,0.2); max-width: 500px; width: 100%; max-height: 90vh; overflow-y: auto; }
    .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 1.5rem 2rem; border-bottom: 1px solid rgba(0,0,0,0.1); }
    .modal-header h3 { margin: 0; color: var(--text); font-size: 1.5rem; }
    .btn-close { background: transparent; border: none; cursor: pointer; color: #666; font-size: 1.5rem; padding: 0.5rem; border-radius: 8px; transition: all 0.3s ease; }
    .modal-body { padding: 2rem; }
    .form-group { margin-bottom: 1.5rem; }
    .form-group label { display: block; margin-bottom: 0.5rem; font-weight: 600; color: var(--text); }
    .form-group input, .form-group textarea { width: 100%; padding: 0.875rem 1.25rem; border: 2px solid rgba(135, 206, 235, 0.2); border-radius: 12px; font-size: 1rem; transition: all 0.3s ease; }
    .form-group input:focus, .form-group textarea:focus { outline: none; border-color: var(--primary); }
    .form-group textarea { resize: vertical; min-height: 100px; }
    .form-actions { display: flex; gap: 1rem; justify-content: flex-end; margin-top: 2rem; }
    .btn-secondary { padding: 0.875rem 1.5rem; background: transparent; border: 2px solid var(--border); border-radius: 12px; font-weight: 600; cursor: pointer; }
    @media (max-width: 768px) {
      .club-management { padding: 1rem; }
      .page-header { flex-direction: column; gap: 1rem; align-items: stretch; }
      .toolbar { flex-direction: column; }
      .clubs-grid { grid-template-columns: 1fr; gap: 1.5rem; }
      .club-actions { flex-direction: column; }
    }
  `]
})
export class ClubManagementComponent implements OnInit {
  private readonly clubService = inject(ClubService);
  private readonly router = inject(Router);

  allClubs: ClubResponse[] = [];
  filteredClubs: ClubResponse[] = [];
  searchQuery: string = '';
  statusFilter: string = '';
  loading: boolean = false;

  showCreateModal: boolean = false;
  creating: boolean = false;
  newClub: any = { name: '', description: '' };

  ngOnInit(): void {
    this.loadClubs();
  }

  goBack(): void {
    this.router.navigate(['/dashboard/admin']);
  }

  // ✅ CORRIGÉ : charge depuis le backend à chaque fois, sans filtre hardcodé
  loadClubs(): void {
    this.loading = true;
    this.clubService.getAll().subscribe({
      next: (clubs) => {
        this.allClubs = clubs || [];
        this.applyFilters();
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur chargement clubs:', err);
        this.loading = false;
      }
    });
  }

  searchClubs(): void {
    this.applyFilters();
  }

  filterClubs(): void {
    this.applyFilters();
  }

  private applyFilters(): void {
    let filtered = [...this.allClubs];
    if (this.searchQuery) {
      const q = this.searchQuery.toLowerCase();
      filtered = filtered.filter(c =>
        c.name.toLowerCase().includes(q) ||
        c.description?.toLowerCase().includes(q)
      );
    }
    if (this.statusFilter) {
      filtered = filtered.filter(c => c.status === this.statusFilter);
    }
    this.filteredClubs = filtered;
  }

  getStatusLabel(status?: string): string {
    const labels: Record<string, string> = {
      'ACTIVE': 'Actif',
      'PENDING_VALIDATION': 'En attente',
      'INACTIVE': 'Inactif'
    };
    return labels[status || ''] || status || 'Inconnu';
  }

  openCreateModal(): void {
    this.showCreateModal = true;
    this.newClub = { name: '', description: '' };
  }

  closeCreateModal(): void {
    this.showCreateModal = false;
  }

  // ✅ CORRIGÉ : après création, recharge depuis le backend
  createClub(): void {
    if (!this.newClub.name || !this.newClub.description) {
      alert('Veuillez remplir tous les champs obligatoires');
      return;
    }
    this.creating = true;
    this.clubService.create({ name: this.newClub.name, description: this.newClub.description }).subscribe({
      next: () => {
        this.creating = false;
        this.closeCreateModal();
        this.loadClubs(); // ✅ rechargement depuis le backend
        alert('Club créé avec succès !');
      },
      error: (error) => {
        this.creating = false;
        const msg = error.error?.message || error.message || 'Erreur lors de la création';
        alert(`Erreur: ${msg}`);
      }
    });
  }

  // ✅ CORRIGÉ : appel HTTP réel au backend
  deleteClub(club: ClubResponse): void {
    if (confirm(`Êtes-vous sûr de vouloir supprimer le club "${club.name}" ?`)) {
      this.clubService.delete(club.id).subscribe({
        next: () => {
          this.loadClubs(); // ✅ rechargement depuis le backend
          alert('Club supprimé avec succès !');
        },
        error: (error) => {
          const msg = error.error?.message || error.message || 'Erreur lors de la suppression';
          alert(`Erreur: ${msg}`);
        }
      });
    }
  }

  // ✅ CORRIGÉ : appel HTTP réel au backend
  toggleClubStatus(club: ClubResponse): void {
    const newStatus = club.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    const action = newStatus === 'INACTIVE' ? 'désactiver' : 'activer';
    if (confirm(`Voulez-vous ${action} le club "${club.name}" ?`)) {
      this.clubService.updateStatus(club.id, newStatus).subscribe({
        next: () => {
          this.loadClubs(); // ✅ rechargement depuis le backend
          alert(`Club ${action} avec succès !`);
        },
        error: (error) => {
          const msg = error.error?.message || error.message || 'Erreur lors du changement de statut';
          alert(`Erreur: ${msg}`);
        }
      });
    }
  }

  viewClub(club: ClubResponse): void {
    this.router.navigate(['/clubs', club.id]);
  }

  getClubLogo(clubName: string): string {
    switch (clubName?.toLowerCase()) {
      case 'webest': return '/assets/webest.jpeg';
      case 'enactus': return '/assets/enactus_logo.png';
      case 'feysa': return '/assets/feysa.jpeg';
      case 'elite': return '/assets/elite.jpeg';
      default: return '/assets/club-logo.png';
    }
  }
}
