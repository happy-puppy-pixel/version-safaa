import { Routes } from '@angular/router';

export const EVENT_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./event-list/event-list.component').then((m) => m.EventListComponent) },
  { path: 'create', loadComponent: () => import('./create-event/create-event.component').then((m) => m.CreateEventComponent) },
  { path: ':id/edit', loadComponent: () => import('./create-event/create-event.component').then((m) => m.CreateEventComponent) },
  { path: ':id/register', loadComponent: () => import('./event-register/event-register.component').then((m) => m.EventRegisterComponent) },
  { path: ':id', loadComponent: () => import('./event-detail/event-detail.component').then((m) => m.EventDetailComponent) }
];
