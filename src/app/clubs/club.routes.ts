import { Routes } from '@angular/router';

export const CLUB_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./club-list/club-list.component').then((m) => m.ClubListComponent) },
  { path: 'propose', loadComponent: () => import('./propose-club/propose-club.component').then((m) => m.ProposeClubComponent) },
  { path: 'roles', loadComponent: () => import('./role-management/role-management.component').then((m) => m.AdminRolesManagementComponent) },
  { path: ':clubId/roles', loadComponent: () => import('./manage-roles/manage-roles.component').then((m) => m.ManageRolesComponent) },
  { path: ':clubId/memberships', loadComponent: () => import('./validate-memberships/validate-memberships.component').then((m) => m.ValidateMembershipsComponent) },
  { path: ':id', loadComponent: () => import('./club-detail/club-detail.component').then((m) => m.ClubDetailComponent) }
];
