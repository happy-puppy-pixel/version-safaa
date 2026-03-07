import { Injectable, inject } from '@angular/core';
import { AuthService } from './auth.service';

export interface UserRole {
  role: string;
  clubId?: number;
  permissions: string[];
}

@Injectable({ providedIn: 'root' })
export class RoleService {
  private readonly auth = inject(AuthService);

  getCurrentUserRole(): UserRole | null {
    const user = this.auth.getCurrentUserData();
    if (!user) return null;

    // ✅ CORRIGÉ: Ordre de priorité correct
    if (this.auth.isAdmin()) {
      return {
        role: 'ADMIN',
        permissions: ['all']
      };
    } else if (this.auth.isPresident()) {
      return {
        role: 'PRESIDENT',
        permissions: ['manage_members', 'manage_events', 'manage_board', 'view_reports']
      };
    } else if (this.auth.isHRManager()) {
      return {
        role: 'HR_MANAGER',
        permissions: ['manage_members', 'review_applications', 'manage_attendance']
      };
    } else if (this.auth.isFinanceManager()) {
      return {
        role: 'FINANCE_MANAGER',
        permissions: ['manage_payments', 'view_financial_reports', 'validate_cash_payments']
      };
    } else if (this.auth.isMediaManager()) {
      return {
        role: 'MEDIA_MANAGER',
        permissions: ['manage_media', 'create_content', 'manage_social_media']
      };
    } else if (this.auth.isLogisticsManager()) {
      return {
        role: 'LOGISTICS_MANAGER',
        permissions: ['manage_events', 'manage_resources', 'coordinate_logistics']
      };
    } else if (this.auth.isBoardMember()) {
      return {
        role: 'BOARD_MEMBER',
        permissions: ['view_events', 'view_members']
      };
    } else {
      return {
        role: 'STUDENT',
        permissions: ['view_events', 'register_events', 'view_clubs']
      };
    }
  }

  hasPermission(permission: string): boolean {
    const role = this.getCurrentUserRole();
    if (!role) return false;

    if (role.permissions.includes('all')) return true;
    return role.permissions.includes(permission);
  }

  /**
   * ✅ Retourne la route du dashboard appropriée selon le rôle
   */
  getDashboardRoute(): string {
    const role = this.getCurrentUserRole();
    if (!role) return '/auth/login';

    console.log('🎯 Rôle détecté pour redirection:', role.role);

    switch (role.role) {
      case 'PRESIDENT':
        return '/dashboard/president';
      case 'FINANCE_MANAGER':
        return '/dashboard/finance';
      case 'HR_MANAGER':
        return '/dashboard/hr';
      case 'MEDIA_MANAGER':
        return '/dashboard/media';
      case 'LOGISTICS_MANAGER':
        return '/dashboard/logistics';
      case 'ADMIN':
        return '/dashboard/admin';
      case 'BOARD_MEMBER':
        return '/dashboard/board';
      default:
        return '/dashboard/student';
    }
  }
}
