import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, NavigationEnd } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { RoleService } from './core/services/role.service';
import { UserService } from './core/services/user.service';
import { PresidentTabService, PresidentTabId } from './core/services/president-tab.service';
import { filter } from 'rxjs/operators';
import { BackToTopComponent } from './shared/components/back-to-top/back-to-top.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterModule, BackToTopComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly roleService = inject(RoleService);
  private readonly userService = inject(UserService);
  private readonly router = inject(Router);
  private readonly presidentTabService = inject(PresidentTabService);

  showHelpModal = false;
  notifications: any[] = [];
  currentPath = '';
  currentUser: any = null;

  ngOnInit(): void {
    this.loadCurrentUser();

    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      this.currentPath = event.url;
    });
  }

  // ========== MÉTHODES D'AUTHENTIFICATION ==========

  private loadCurrentUser(): void {
    this.userService.getUserProfile().subscribe({
      next: (user) => {
        this.currentUser = user;
      },
      error: () => {
        const storedUser = localStorage.getItem('currentUser');
        if (storedUser) {
          try { this.currentUser = JSON.parse(storedUser); } catch { this.currentUser = null; }
        }
      }
    });
  }

  isAuthenticated(): boolean {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    return token ? true : !!this.currentUser;
  }

  getUserName(): string {
    if (!this.currentUser) return 'Utilisateur';
    const firstName = this.currentUser.firstName || this.currentUser.firstname || this.currentUser.prenom || '';
    const lastName = this.currentUser.lastName || this.currentUser.lastname || this.currentUser.nom || '';
    return `${firstName} ${lastName}`.trim() || this.currentUser.email || 'Utilisateur';
  }

  getUserInitials(): string {
    if (!this.currentUser) return 'U';
    const firstName = this.currentUser.firstName || this.currentUser.firstname || this.currentUser.prenom || '';
    const lastName = this.currentUser.lastName || this.currentUser.lastname || this.currentUser.nom || '';
    return ((firstName.charAt(0) || '') + (lastName.charAt(0) || '')).toUpperCase() || 'U';
  }

  logout(): void {
    this.currentUser = null;
    localStorage.removeItem('currentUser');
    localStorage.removeItem('token');
    sessionStorage.removeItem('token');
    localStorage.removeItem('dashboard_welcome');
    this.auth.logout();
    this.router.navigate(['/auth/login']);
  }

  // ========== MÉTHODES DE RÔLES ==========

  hasRole(roles: string[]): boolean {
    const userRole = this.roleService.getCurrentUserRole();
    if (!userRole) return false;
    return roles.includes(userRole.role);
  }

  getCurrentRoleLabel(): string {
    const role = this.roleService.getCurrentUserRole();
    if (!role) return 'Visiteur';
    const labels: { [key: string]: string } = {
      'PRESIDENT': 'Président',
      'FINANCE_MANAGER': 'Responsable Finances',
      'HR_MANAGER': 'Responsable RH',
      'MEDIA_MANAGER': 'Responsable Médias',
      'LOGISTICS_MANAGER': 'Responsable Logistique',
      'STUDENT': 'Étudiant',
      'ADMIN': 'Administrateur'
    };
    return labels[role.role] || role.role;
  }

  getCurrentRoleClass(): string {
    const role = this.roleService.getCurrentUserRole();
    if (!role) return 'role-visitor';
    return `role-${role.role.toLowerCase().replace(/_/g, '-')}`;
  }

  getRoleIcon(): string {
    const role = this.roleService.getCurrentUserRole();
    if (!role) return 'fas fa-user';
    const icons: { [key: string]: string } = {
      'PRESIDENT': 'fas fa-crown',
      'FINANCE_MANAGER': 'fas fa-money-bill-wave',
      'HR_MANAGER': 'fas fa-user-friends',
      'MEDIA_MANAGER': 'fas fa-photo-video',
      'LOGISTICS_MANAGER': 'fas fa-truck-loading',
      'STUDENT': 'fas fa-user-graduate',
      'ADMIN': 'fas fa-cogs'
    };
    return icons[role.role] || 'fas fa-user';
  }

  // ========== MÉTHODES DE NAVIGATION ==========

  /** Navigate to president dashboard and switch to the given tab (sidebar uses this instead of route links). */
  goToPresidentTab(tab: PresidentTabId): void {
    this.presidentTabService.setTab(tab);
    if (!this.currentPath.includes('/dashboard/president')) {
      this.router.navigate(['/dashboard/president']);
    }
  }

  isHomePage(): boolean {
    return !this.currentPath.includes('/dashboard') &&
      !this.currentPath.includes('/auth') &&
      !this.currentPath.includes('/login') &&
      !this.currentPath.includes('/clubs') &&
      !this.currentPath.includes('/events') &&
      !this.currentPath.includes('/admin') &&
      !this.currentPath.includes('/members') &&
      !this.currentPath.includes('/settings') &&
      !this.currentPath.includes('/payments') &&
      !this.currentPath.includes('/access-denied');
  }

  isDashboardPage(): boolean {
    return this.currentPath.includes('/dashboard');
  }

  isLoginPage(): boolean {
    return this.currentPath.includes('/login') || this.currentPath.includes('/auth/login');
  }

  // ========== NOTIFICATIONS — DÉSACTIVÉES ==========

  hasNotifications(): boolean {
    return false; // notifications désactivées
  }

  dismissNotification(id: number): void {
    this.notifications = this.notifications.filter(n => n.id !== id);
  }

  // ========== ACTIONS RAPIDES ==========

  quickAddPayment(): void {
    if (this.hasRole(['PRESIDENT', 'FINANCE_MANAGER'])) this.router.navigate(['/payments/create']);
    else alert('Permissions insuffisantes');
  }

  quickAddMember(): void {
    if (this.hasRole(['PRESIDENT', 'HR_MANAGER'])) this.router.navigate(['/members/create']);
    else alert('Permissions insuffisantes');
  }

  quickAddEvent(): void {
    if (this.hasRole(['PRESIDENT', 'LOGISTICS_MANAGER'])) this.router.navigate(['/events/create']);
    else alert('Permissions insuffisantes');
  }

  quickCreatePost(): void {
    if (this.hasRole(['MEDIA_MANAGER', 'PRESIDENT'])) this.router.navigate(['/posts/create']);
    else alert('Permissions insuffisantes');
  }

  // ========== AIDE ==========

  showHelp(): void { this.showHelpModal = true; }
  closeHelpModal(): void { this.showHelpModal = false; }
  contactSupport(): void { window.location.href = 'mailto:support@estudent-clubs.ma'; }
}