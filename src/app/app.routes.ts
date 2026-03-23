import { Routes } from '@angular/router';
import { PresidentGuard } from './core/guards/president.guard';
import { FinanceGuard } from './core/guards/finance.guard';
import { HRGuard } from './core/guards/hr.guard';
import { MediaGuard } from './core/guards/media.guard';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  // Page publique par défaut
  {
    path: '',
    loadComponent: () => import('./home/home.component').then((m) => m.HomeComponent)
  },

  // Auth
  {
    path: 'auth',
    loadChildren: () => import('./auth/auth.routes').then((m) => m.AUTH_ROUTES)
  },

  // Redirect intelligent après login
  {
    path: 'dashboard/redirect',
    loadComponent: () => import('./dashboard/dashboard-redirect.component').then((m) => m.DashboardRedirectComponent),
    canActivate: [authGuard]
  },

  // Dashboards protégés
  {
    path: 'dashboard/president',
    loadComponent: () => import('./dashboard/club-president-dashboard/club-president-dashboard.component').then((m) => m.ClubPresidentDashboardComponent),
    canActivate: [PresidentGuard]
  },
  {
    path: 'dashboard/finance',
    loadComponent: () => import('./dashboard/finance-manager-dashboard/finance-manager-dashboard.component').then((m) => m.FinanceManagerDashboardComponent),
    canActivate: [FinanceGuard]
  },
  {
    path: 'dashboard/hr',
    loadComponent: () => import('./dashboard/hr-manager-dashboard/hr-manager-dashboard.component').then((m) => m.HRManagerDashboardComponent),
    canActivate: [HRGuard]
  },
  {
    path: 'dashboard/media',
    loadComponent: () => import('./dashboard/media-manager-dashboard/media-manager-dashboard.component').then((m) => m.MediaManagerDashboardComponent),
    canActivate: [MediaGuard]
  },
  {
    path: 'dashboard/admin',
    loadComponent: () => import('./dashboard/admin-dashboard/admin-dashboard.component').then((m) => m.AdminDashboardComponent),
    canActivate: [adminGuard]
  },
  {
    path: 'dashboard/student',
    loadComponent: () => import('./dashboard/student-dashboard/student-dashboard.component').then((m) => m.StudentDashboardComponent),
    canActivate: [authGuard]
  },

  // Admin section
  {
    path: 'admin',
    canActivate: [adminGuard],
    children: [
      {
        path: 'users',
        loadComponent: () => import('./admin/user-management/user-management.component').then((m) => m.UserManagementComponent)
      },
      {
        path: 'clubs',
        loadComponent: () => import('./admin/club-management/club-management.component').then((m) => m.ClubManagementComponent)
      },
      {
        path: 'proposals',
        loadComponent: () => import('./admin/club-proposals/club-proposals.component').then((m) => m.ClubProposalsComponent)
      },
      {
        path: 'roles',
        loadComponent: () => import('./admin/roles-management/roles-management.component').then((m) => m.AdminRolesManagementComponent)
      },
      {
        path: 'members',
        loadComponent: () => import('./members/members.component').then((m) => m.MembersComponent)
      },
      {
        path: '',
        redirectTo: '/dashboard/admin',
        pathMatch: 'full'
      }
    ]
  },

  // Members (standalone)
  {
    path: 'members',
    loadComponent: () => import('./members/members.component').then((m) => m.MembersComponent),
    canActivate: [authGuard]
  },

  // Clubs
  {
    path: 'clubs',
    loadChildren: () => import('./clubs/club.routes').then((m) => m.CLUB_ROUTES)
  },

  // Events
  {
    path: 'events',
    loadChildren: () => import('./events/event.routes').then((m) => m.EVENT_ROUTES)
  },

  // Login shortcuts
  { path: 'login', redirectTo: '/auth/login', pathMatch: 'full' },
  { path: 'register', redirectTo: '/auth/register', pathMatch: 'full' },

  // 404
  {
    path: '**',
    loadComponent: () => import('./core/components/not-found/not-found.component').then((m) => m.NotFoundComponent)
  }
];
