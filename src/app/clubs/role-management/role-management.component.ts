import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MembershipService, MembershipResponse } from '../../core/services/membership.service';
import { ClubService, ClubResponse } from '../../core/services/club.service';
import { UserService, UserResponse } from '../../core/services/user.service';

@Component({
  selector: 'app-admin-roles-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="roles-page">
      <div class="page-header">
        <div>
          <h1><i class="fas fa-tags"></i> Gestion des Rôles</h1>
          <p class="subtitle">Gérez les rôles et permissions des membres dans les clubs</p>
        </div>
        <button class="btn-primary" (click)="openAssignModal()">
          <i class="fas fa-plus"></i> Assigner un rôle
        </button>
      </div>

      <!-- Stats -->
      <div class="roles-stats">
        @for (stat of roleStats; track stat.value) {
          <div class="stat-card" [style.borderColor]="stat.color">
            <div class="stat-icon" [style.background]="stat.color">
              <i [class]="stat.icon"></i>
            </div>
            <div class="stat-info">
              <span class="stat-num">{{ stat.count }}</span>
              <span class="stat-label">{{ stat.label }}</span>
            </div>
          </div>
        }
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
          @for (club of clubs; track club.id) {
            <option [value]="club.id">{{ club.name }}</option>
          }
        </select>
        <select [(ngModel)]="roleFilter" (change)="applyFilters()">
          <option value="">Tous les rôles</option>
          <option value="PRESIDENT">Président</option>
          <option value="HR_MANAGER">Resp. RH</option>
          <option value="FINANCE_MANAGER">Resp. Finances</option>
          <option value="MEDIA_MANAGER">Resp. Médias</option>
          <option value="MEMBER">Membre</option>
        </select>
      </div>

      @if (loading) {
        <div class="center-state">
          <i class="fas fa-spinner fa-spin fa-2x"></i>
          <p>Chargement...</p>
        </div>
      }

      @if (!loading) {
        <div class="table-wrapper">
          <table class="roles-table">
            <thead>
              <tr>
                <th>Membre</th>
                <th>Email</th>
                <th>Club</th>
                <th>Rôle</th>
                <th>Statut</th>
                <th>Depuis</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (member of filteredMembers; track member.id) {
                <tr>
                  <td class="member-cell">
                    <div class="avatar" [style.background]="getAvatarColor(member.studentFirstName)">
                      {{ getInitials(member.studentFirstName, member.studentLastName) }}
                    </div>
                    <span class="member-name">{{ member.studentFirstName }} {{ member.studentLastName }}</span>
                  </td>
                  <td>{{ member.studentEmail }}</td>
                  <td>
                    <span class="club-badge">{{ member.clubName }}</span>
                  </td>
                  <td>
                    <span class="role-badge" [class]="'role-' + (member.role || 'MEMBER').toLowerCase().replace('_', '-')">
                      <i [class]="getRoleIcon(member.role)"></i>
                      {{ getRoleLabel(member.role) }}
                    </span>
                  </td>
                  <td>
                    <span class="status-dot" [class]="'s-' + member.status.toLowerCase()">
                      {{ getStatusLabel(member.status) }}
                    </span>
                  </td>
                  <td>{{ formatDate(member.startDate) }}</td>
                  <td>
                    <div class="act-btns">
                      <button class="btn-act edit" (click)="openChangeRoleModal(member)" title="Changer le rôle">
                        <i class="fas fa-exchange-alt"></i>
                      </button>
                      <button class="btn-act del" (click)="confirmRemove(member)" title="Retirer">
                        <i class="fas fa-user-minus"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              }
              @if (filteredMembers.length === 0) {
                <tr><td colspan="7" class="empty-row">
                  <i class="fas fa-tags fa-2x"></i>
                  <p>Aucun membre trouvé</p>
                </td></tr>
              }
            </tbody>
          </table>
        </div>
      }

      <!-- Modal assigner un rôle -->
      @if (showAssignModal) {
        <div class="modal-overlay" (click)="closeModal()">
          <div class="modal-box" (click)="$event.stopPropagation()">
            <div class="modal-hdr">
              <h3><i class="fas fa-user-tag"></i> Assigner un rôle</h3>
              <button class="btn-close" (click)="closeModal()"><i class="fas fa-times"></i></button>
            </div>
            <div class="modal-body">
              <div class="form-group">
                <label>Étudiant *</label>
                <select [(ngModel)]="assignForm.studentId" required>
                  <option value="">Sélectionner un étudiant</option>
                  @for (user of users; track user.id) {
                    <option [value]="user.id">{{ user.firstName }} {{ user.lastName }} ({{ user.email }})</option>
                  }
                </select>
              </div>
              <div class="form-group">
                <label>Club *</label>
                <select [(ngModel)]="assignForm.clubId" required>
                  <option value="">Sélectionner un club</option>
                  @for (club of clubs; track club.id) {
                    <option [value]="club.id">{{ club.name }}</option>
                  }
                </select>
              </div>
              <div class="form-group">
                <label>Rôle *</label>
                <div class="role-selector">
                  @for (r of availableRoles; track r.value) {
                    <div class="role-option" [class.selected]="assignForm.role === r.value"
                         (click)="assignForm.role = r.value">
                      <i [class]="r.icon" [style.color]="r.color"></i>
                      <span>{{ r.label }}</span>
                    </div>
                  }
                </div>
              </div>
              @if (assignError) {
                <div class="alert-error"><i class="fas fa-exclamation-circle"></i> {{ assignError }}</div>
              }
              <div class="modal-actions">
                <button class="btn-cancel" (click)="closeModal()">Annuler</button>
                <button class="btn-primary" (click)="assignRole()"
                  [disabled]="assigning || !assignForm.studentId || !assignForm.clubId || !assignForm.role">
                  @if (assigning) { <i class="fas fa-spinner fa-spin"></i> } @else { <i class="fas fa-check"></i> }
                  Assigner
                </button>
              </div>
            </div>
          </div>
        </div>
      }

      <!-- Modal changer un rôle -->
      @if (showChangeModal && selectedMember) {
        <div class="modal-overlay" (click)="closeModal()">
          <div class="modal-box" (click)="$event.stopPropagation()">
            <div class="modal-hdr">
              <h3><i class="fas fa-exchange-alt"></i> Changer le rôle</h3>
              <button class="btn-close" (click)="closeModal()"><i class="fas fa-times"></i></button>
            </div>
            <div class="modal-body">
              <div class="member-info-card">
                <div class="avatar" [style.background]="getAvatarColor(selectedMember.studentFirstName)">
                  {{ getInitials(selectedMember.studentFirstName, selectedMember.studentLastName) }}
                </div>
                <div>
                  <strong>{{ selectedMember.studentFirstName }} {{ selectedMember.studentLastName }}</strong>
                  <p>{{ selectedMember.clubName }}</p>
                  <span class="role-badge" [class]="'role-' + (selectedMember.role || 'MEMBER').toLowerCase().replace('_', '-')">
                    Rôle actuel: {{ getRoleLabel(selectedMember.role) }}
                  </span>
                </div>
              </div>
              <div class="form-group">
                <label>Nouveau rôle *</label>
                <div class="role-selector">
                  @for (r of availableRoles; track r.value) {
                    <div class="role-option" [class.selected]="newRole === r.value"
                         (click)="newRole = r.value">
                      <i [class]="r.icon" [style.color]="r.color"></i>
                      <span>{{ r.label }}</span>
                    </div>
                  }
                </div>
              </div>
              <div class="modal-actions">
                <button class="btn-cancel" (click)="closeModal()">Annuler</button>
                <button class="btn-primary" (click)="changeRole()" [disabled]="!newRole || newRole === selectedMember.role">
                  <i class="fas fa-save"></i> Sauvegarder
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
    .roles-page { 
      max-width: 1200px; 
      margin-left: auto;
      margin-right: auto;
      padding-left: 20px;
      padding-right: 20px;
      padding-top: 2rem;
      padding-bottom: 3rem;
    }
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2.5rem; }
    .page-header h1 { font-size: 2.2rem; font-weight: 700; margin: 0; display: flex; align-items: center; gap: 1rem; }
    .page-header h1 i { color: var(--accent, #f7c94b); }
    .subtitle { color: var(--text-light, #666); margin: 0; }
    .btn-primary { background: linear-gradient(135deg, var(--accent, #f7c94b), #e74c3c); color: white; border: none; padding: 0.8rem 1.8rem; border-radius: 12px; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 0.6rem; transition: all 0.3s ease; font-size: 1rem; box-shadow: 0 2px 8px rgba(247, 201, 75, 0.15); }
    .btn-primary:hover { transform: translateY(-3px); box-shadow: 0 6px 20px rgba(247, 201, 75, 0.25); }
    .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
    .roles-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 1.5rem; margin-bottom: 2.5rem; }
    .stat-card { background: linear-gradient(135deg, #ffffff, #f8fafc); border-radius: 16px; padding: 1.5rem; display: flex; align-items: center; gap: 1.2rem; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08); border-left: 5px solid transparent; transition: all 0.3s ease; }
    .stat-icon { width: 50px; height: 50px; border-radius: 12px; display: flex; align-items: center; justify-content: center; color: white; font-size: 1.2rem; flex-shrink: 0; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1); }
    .stat-num { font-size: 1.8rem; font-weight: 800; color: #1a1a2e; display: block; line-height: 1; }
    .stat-label { font-size: 0.8rem; color: #6b7280; font-weight: 500; }
    .toolbar { display: flex; gap: 1rem; margin-bottom: 2rem; flex-wrap: wrap; align-items: center; }
    .search-bar { flex: 1; position: relative; min-width: 250px; }
    .search-bar i { position: absolute; left: 1rem; top: 50%; transform: translateY(-50%); color: #999; }
    .search-bar input { width: 100%; padding: 1rem 1rem 1rem 3rem; border: 2px solid #e5e7eb; border-radius: 12px; outline: none; box-sizing: border-box; height: 44px; font-size: 0.95rem; }
    .search-bar input:focus { border-color: var(--accent, #f7c94b); }
    .toolbar select { padding: 1rem 1rem; border: 2px solid #e5e7eb; border-radius: 12px; outline: none; cursor: pointer; min-width: 160px; height: 44px; font-size: 0.95rem; }
    .table-wrapper { background: linear-gradient(135deg, #ffffff, #f9fafb); border-radius: 20px; box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1); overflow: hidden; border: 1px solid #e5e7eb; }
    .roles-table { width: 100%; border-collapse: collapse; border-radius: 16px; overflow: hidden; }
    .roles-table thead tr { background: #f8f9fa; }
    .roles-table th { padding: 1.2rem 1.5rem; text-align: left; font-weight: 600; font-size: 0.85rem; color: #374151; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 2px solid #e5e7eb; background: #f8fafc; }
    .roles-table td { padding: 1.2rem 1.5rem; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
    .roles-table tbody tr:hover { background: linear-gradient(135deg, #f8fafc, #f1f5f9); transform: scale(1.01); transition: all 0.2s ease; }
    .member-cell { display: flex; align-items: center; gap: 0.75rem; }
    .avatar { width: 38px; height: 38px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.82rem; color: white; flex-shrink: 0; }
    .member-name { font-weight: 600; }
    .club-badge { background: #f3f4f6; color: #374151; padding: 0.25rem 0.7rem; border-radius: 20px; font-size: 0.82rem; font-weight: 500; }
    .role-badge { display: inline-flex; align-items: center; gap: 0.4rem; padding: 0.3rem 0.75rem; border-radius: 20px; font-size: 0.82rem; font-weight: 600; }
    .role-president { background: #fef3c7; color: #92400e; }
    .role-hr-manager { background: #dbeafe; color: #1e40af; }
    .role-finance-manager { background: #d1fae5; color: #065f46; }
    .role-media-manager { background: #ede9fe; color: #5b21b6; }
    .role-member { background: #f3f4f6; color: #374151; }
    .status-dot { display: inline-flex; align-items: center; gap: 0.4rem; padding: 0.25rem 0.6rem; border-radius: 20px; font-size: 0.8rem; font-weight: 600; }
    .s-active { background: #d1fae5; color: #065f46; }
    .s-pending { background: #fef3c7; color: #92400e; }
    .s-inactive { background: #fee2e2; color: #991b1b; }
    .act-btns { display: flex; gap: 0.75rem; }
    .btn-act { width: 38px; height: 38px; border-radius: 10px; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 0.9rem; transition: all 0.3s ease; position: relative; }
    .btn-act.edit { background: #dbeafe; color: #1d4ed8; }
    .btn-act:hover { transform: scale(1.1); box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2); }
    .btn-act.del { background: #fee2e2; color: #dc2626; }
    .btn-act.del:hover { background: #fecaca; }
    .empty-row { text-align: center; padding: 3rem !important; color: #9ca3af; }
    .empty-row i, .empty-row p { display: block; margin: 0.5rem auto; }
    .center-state { text-align: center; padding: 4rem; color: #9ca3af; }
    .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 1rem; }
    .modal-box { background: white; border-radius: 20px; width: 100%; max-width: 520px; overflow: hidden; box-shadow: 0 20px 60px rgba(0,0,0,0.3); }
    .modal-hdr { padding: 1.5rem 2rem; border-bottom: 1px solid #e5e7eb; display: flex; justify-content: space-between; align-items: center; background: #f8f9fa; }
    .modal-hdr h3 { font-size: 1.1rem; font-weight: 700; margin: 0; display: flex; align-items: center; gap: 0.5rem; }
    .btn-close { background: none; border: none; font-size: 1.1rem; cursor: pointer; color: #9ca3af; }
    .modal-body { padding: 1.75rem; }
    .form-group { margin-bottom: 1.25rem; }
    .form-group label { display: block; font-weight: 600; margin-bottom: 0.5rem; font-size: 0.9rem; color: #374151; }
    .form-group select { width: 100%; padding: 0.75rem 1rem; border: 2px solid #e5e7eb; border-radius: 10px; outline: none; font-size: 0.95rem; }
    .form-group select:focus { border-color: var(--accent, #f7c94b); }
    .role-selector { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }
    .role-option { padding: 0.85rem; border: 2px solid #e5e7eb; border-radius: 10px; cursor: pointer; display: flex; align-items: center; gap: 0.6rem; font-weight: 500; font-size: 0.9rem; transition: all 0.2s; }
    .role-option:hover { border-color: var(--accent, #f7c94b); background: #fffbeb; }
    .role-option.selected { border-color: var(--accent, #f7c94b); background: #fffbeb; font-weight: 700; }
    .member-info-card { display: flex; align-items: center; gap: 1rem; padding: 1rem; background: #f9fafb; border-radius: 12px; margin-bottom: 1.25rem; }
    .member-info-card p { margin: 0.25rem 0 0.5rem; color: #6b7280; font-size: 0.9rem; }
    .alert-error { background: #fee2e2; color: #dc2626; padding: 0.75rem 1rem; border-radius: 8px; font-size: 0.9rem; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem; }
    .modal-actions { display: flex; justify-content: flex-end; gap: 1rem; margin-top: 1.5rem; }
    .btn-cancel { padding: 0.75rem 1.5rem; border: 2px solid #e5e7eb; background: white; border-radius: 10px; cursor: pointer; font-weight: 600; }
    .btn-cancel:hover { background: #f3f4f6; }
    .toast { position: fixed; bottom: 2rem; right: 2rem; padding: 1rem 1.5rem; border-radius: 12px; display: flex; align-items: center; gap: 0.75rem; font-weight: 600; z-index: 9999; animation: si 0.3s ease; }
    .toast.tsuccess { background: #059669; color: white; }
    .toast.terror { background: #dc2626; color: white; }
    @keyframes si { from { transform: translateX(100px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
  `]
})
export class AdminRolesManagementComponent implements OnInit {
  private readonly membershipService = inject(MembershipService);
  private readonly clubService = inject(ClubService);
  private readonly userService = inject(UserService);

  allMembers: MembershipResponse[] = [];
  filteredMembers: MembershipResponse[] = [];
  clubs: ClubResponse[] = [];
  users: UserResponse[] = [];
  loading = true;
  searchQuery = '';
  clubFilter = '';
  roleFilter = '';
  showAssignModal = false;
  showChangeModal = false;
  selectedMember: MembershipResponse | null = null;
  newRole = '';
  assigning = false;
  assignError = '';
  toast: { message: string; type: 'success' | 'error' } | null = null;

  assignForm = { studentId: '', clubId: '', role: '' };

  availableRoles = [
    { value: 'PRESIDENT', label: 'Président', icon: 'fas fa-crown', color: '#f59e0b' },
    { value: 'HR_MANAGER', label: 'Resp. RH', icon: 'fas fa-user-friends', color: '#3b82f6' },
    { value: 'FINANCE_MANAGER', label: 'Resp. Finances', icon: 'fas fa-money-bill', color: '#10b981' },
    { value: 'MEDIA_MANAGER', label: 'Resp. Médias', icon: 'fas fa-photo-video', color: '#8b5cf6' },
    { value: 'MEMBER', label: 'Membre', icon: 'fas fa-user', color: '#6b7280' },
  ];

  get roleStats() {
    const counts: Record<string, number> = {};
    this.allMembers.forEach(m => { const r = m.role || 'MEMBER'; counts[r] = (counts[r] || 0) + 1; });
    return this.availableRoles.map(r => ({
      ...r,
      count: counts[r.value] || 0,
      color: r.color,
    }));
  }

  ngOnInit(): void { this.loadData(); }

  loadData(): void {
    this.loading = true;
    this.membershipService.getAll().subscribe({
      next: (m) => { this.allMembers = m; this.applyFilters(); this.loading = false; },
      error: () => { this.loading = false; }
    });
    this.clubService.getAll().subscribe({ next: (c) => this.clubs = c, error: () => {} });
    this.userService.getAllUsers().subscribe({ next: (u) => this.users = u, error: () => {} });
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
    if (this.clubFilter) r = r.filter(m => m.clubId === +this.clubFilter);
    if (this.roleFilter) r = r.filter(m => (m.role || 'MEMBER') === this.roleFilter);
    this.filteredMembers = r;
  }

  openAssignModal(): void { this.assignForm = { studentId: '', clubId: '', role: '' }; this.assignError = ''; this.showAssignModal = true; }

  openChangeRoleModal(m: MembershipResponse): void {
    this.selectedMember = m;
    this.newRole = m.role || 'MEMBER';
    this.showChangeModal = true;
  }

  assignRole(): void {
    if (!this.assignForm.studentId || !this.assignForm.clubId || !this.assignForm.role) return;
    this.assigning = true;
    this.membershipService.create({
      studentId: +this.assignForm.studentId,
      clubId: +this.assignForm.clubId,
      role: this.assignForm.role,
      startDate: new Date().toISOString().split('T')[0]
    }).subscribe({
      next: (m) => {
        this.allMembers.push(m);
        this.applyFilters();
        this.closeModal();
        this.showToast('Rôle assigné avec succès', 'success');
        this.assigning = false;
      },
      error: (err) => {
        this.assignError = err?.error?.message || 'Erreur lors de l\'assignation';
        this.assigning = false;
      }
    });
  }

  changeRole(): void {
    if (!this.selectedMember || !this.newRole) return;
    const idx = this.allMembers.findIndex(m => m.id === this.selectedMember!.id);
    if (idx >= 0) {
      this.allMembers[idx] = { ...this.allMembers[idx], role: this.newRole };
      this.applyFilters();
    }
    this.showToast('Rôle modifié avec succès', 'success');
    this.closeModal();
  }

  confirmRemove(m: MembershipResponse): void {
    if (!confirm(`Retirer ${m.studentFirstName} ${m.studentLastName} du club ${m.clubName} ?`)) return;
    this.membershipService.delete(m.id).subscribe({
      next: () => {
        this.allMembers = this.allMembers.filter(x => x.id !== m.id);
        this.applyFilters();
        this.showToast('Membre retiré', 'success');
      },
      error: () => this.showToast('Erreur lors de la suppression', 'error')
    });
  }

  closeModal(): void { this.showAssignModal = false; this.showChangeModal = false; this.selectedMember = null; }

  getInitials(f: string, l: string): string { return ((f?.charAt(0)||'')+(l?.charAt(0)||'')).toUpperCase() || '?'; }

  getAvatarColor(name: string): string {
    const colors = ['#f59e0b','#3b82f6','#10b981','#8b5cf6','#ef4444','#f97316','#06b6d4'];
    return colors[(name?.charCodeAt(0) || 0) % colors.length];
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
    const m: Record<string,string> = {ACTIVE:'Actif',PENDING:'En attente',INACTIVE:'Inactif'};
    return m[s] || s;
  }

  formatDate(d: string): string { if (!d) return '—'; return new Date(d).toLocaleDateString('fr-FR', {day:'2-digit',month:'short',year:'numeric'}); }

  private showToast(msg: string, type: 'success'|'error'): void { this.toast = {message:msg,type}; setTimeout(()=>this.toast=null,3500); }
}
