import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ClubService, ClubResponse } from '../../core/services/club.service';

@Component({
  selector: 'app-club-management',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="club-management">
      <h1>Gestion des Clubs</h1>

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

      <div class="clubs-grid">
        @for (club of filteredClubs; track club.id) {
          <div class="club-card">
            <div class="club-header">
              <h3>{{ club.name }}</h3>
              <span class="status-badge" [class]="club.status.toLowerCase()">
                {{ getStatusLabel(club.status) }}
              </span>
            </div>
            <div class="club-body">
              <p class="description">{{ club.description }}</p>
              <div class="club-stats">
                <span><i class="fas fa-users"></i> {{ club.memberCount || 0 }} membres</span>
                <span><i class="fas fa-calendar"></i> Créé le {{ formatDate(club.createdAt) }}</span>
              </div>
            </div>
            <div class="club-actions">
              <button class="btn-icon" (click)="viewClub(club)" title="Voir">
                <i class="fas fa-eye"></i>
              </button>
              <button class="btn-icon" (click)="editClub(club)" title="Modifier">
                <i class="fas fa-edit"></i>
              </button>
              @if (club.status === 'PENDING_VALIDATION') {
                <button class="btn-icon success" (click)="validateClub(club)" title="Valider">
                  <i class="fas fa-check"></i>
                </button>
                <button class="btn-icon danger" (click)="rejectClub(club)" title="Rejeter">
                  <i class="fas fa-times"></i>
                </button>
              }
              <button class="btn-icon danger" (click)="toggleClubStatus(club)"
                      [title]="club.status === 'ACTIVE' ? 'Désactiver' : 'Activer'">
                <i class="fas" [class.fa-toggle-on]="club.status === 'ACTIVE'"
                          [class.fa-toggle-off]="club.status !== 'ACTIVE'"></i>
              </button>
            </div>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .club-management {
      padding: 2rem;
    }
    h1 {
      margin-bottom: 2rem;
    }
    .toolbar {
      display: flex;
      gap: 1rem;
      margin-bottom: 2rem;
    }
    .search-bar {
      flex: 2;
    }
    .search-bar input {
      width: 100%;
      padding: 0.75rem 1rem;
      border: 2px solid #e0e0e0;
      border-radius: 8px;
    }
    .filter-bar select {
      padding: 0.75rem 1rem;
      border: 2px solid #e0e0e0;
      border-radius: 8px;
      min-width: 200px;
    }
    .clubs-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 1.5rem;
    }
    .club-card {
      background: white;
      border-radius: 12px;
      box-shadow: 0 4px 16px rgba(0,0,0,0.1);
      overflow: hidden;
      transition: all 0.3s ease;
    }
    .club-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0,0,0,0.15);
    }
    .club-header {
      padding: 1.5rem;
      background: linear-gradient(135deg, #87CEEB, #5fa8d3);
      color: white;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .club-header h3 {
      margin: 0;
      font-size: 1.25rem;
    }
    .status-badge {
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
      font-size: 0.8rem;
      background: rgba(255,255,255,0.2);
    }
    .club-body {
      padding: 1.5rem;
    }
    .description {
      color: #666;
      margin-bottom: 1rem;
      line-height: 1.5;
    }
    .club-stats {
      display: flex;
      gap: 1rem;
      font-size: 0.9rem;
      color: #666;
    }
    .club-stats span {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .club-actions {
      display: flex;
      padding: 1rem 1.5rem;
      border-top: 1px solid #e0e0e0;
      gap: 0.5rem;
    }
    .btn-icon {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      border: none;
      background: transparent;
      cursor: pointer;
      transition: all 0.3s ease;
    }
    .btn-icon:hover {
      background: rgba(0,0,0,0.1);
    }
    .btn-icon.success:hover {
      background: rgba(46,213,115,0.1);
      color: #2ed573;
    }
    .btn-icon.danger:hover {
      background: rgba(255,71,87,0.1);
      color: #ff4757;
    }
  `]
})
export class ClubManagementComponent implements OnInit {
  private readonly clubService = inject(ClubService);

  allClubs: ClubResponse[] = [];
  filteredClubs: ClubResponse[] = [];
  searchQuery: string = '';
  statusFilter: string = '';

  ngOnInit(): void {
    this.loadClubs();
  }

  private loadClubs(): void {
    this.clubService.getAll().subscribe({
      next: (clubs) => {
        this.allClubs = clubs;
        this.filteredClubs = clubs;
      },
      error: (err) => {
        console.error('Erreur chargement clubs:', err);
      }
    });
  }

  searchClubs(): void {
    this.filteredClubs = this.allClubs.filter(club =>
      club.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
      club.description?.toLowerCase().includes(this.searchQuery.toLowerCase())
    );
    this.applyStatusFilter();
  }

  filterClubs(): void {
    this.applyStatusFilter();
  }

  private applyStatusFilter(): void {
    let filtered = this.allClubs;

    if (this.searchQuery) {
      filtered = filtered.filter(club =>
        club.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        club.description?.toLowerCase().includes(this.searchQuery.toLowerCase())
      );
    }

    if (this.statusFilter) {
      filtered = filtered.filter(club => club.status === this.statusFilter);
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

  formatDate(dateStr?: string): string {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('fr-FR');
  }

  viewClub(club: ClubResponse): void {
    console.log('Voir club:', club);
  }

  editClub(club: ClubResponse): void {
    console.log('Modifier club:', club);
  }

  validateClub(club: ClubResponse): void {
    if (confirm(`Valider le club "${club.name}" ?`)) {
      // Appel service pour valider
      alert('Club validé avec succès');
      this.loadClubs();
    }
  }

  rejectClub(club: ClubResponse): void {
    const reason = prompt('Raison du rejet:');
    if (reason !== null) {
      // Appel service pour rejeter
      alert('Club rejeté');
      this.loadClubs();
    }
  }

  toggleClubStatus(club: ClubResponse): void {
    const action = club.status === 'ACTIVE' ? 'désactiver' : 'activer';
    if (confirm(`Voulez-vous ${action} le club "${club.name}" ?`)) {
      // Appel service pour changer statut
      club.status = club.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
      alert(`Club ${action} avec succès`);
    }
  }
}
