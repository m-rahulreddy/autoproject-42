import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
import { roleGuard } from './core/role.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'auth' },
  { path: 'auth', loadComponent: () => import('./auth/auth.component').then(m => m.AuthComponent) },

  { path: 'dashboard', canActivate: [authGuard, roleGuard(['creator'])], loadComponent: () => import('./features/dashboard/creator-dashboard.component').then(m => m.CreatorDashboardComponent) },
  { path: 'approvals', canActivate: [authGuard, roleGuard(['approver'])], loadComponent: () => import('./features/approvals/approver-dashboard.component').then(m => m.ApproverDashboardComponent) },
  { path: 'approvals/:id', canActivate: [authGuard, roleGuard(['approver'])], loadComponent: () => import('./features/approvals/review.component').then(m => m.ApproverReviewComponent) },
  { path: 'profile', canActivate: [authGuard], loadComponent: () => import('./features/profile/profile.component').then(m => m.ProfileComponent) },

  // Placeholders (to be implemented next)
  { path: 'proposals', canActivate: [authGuard, roleGuard(['creator'])], loadComponent: () => import('./features/proposals/list.component').then(m => m.ProposalsListComponent) },
  { path: 'templates', canActivate: [authGuard, roleGuard(['creator'])], loadComponent: () => import('./features/templates/list.component').then(m => m.TemplatesListComponent) },
  { path: 'clients', canActivate: [authGuard, roleGuard(['creator'])], loadComponent: () => import('./features/clients/list.component').then(m => m.ClientsListComponent) },
  { path: 'analytics', canActivate: [authGuard, roleGuard(['creator'])], loadComponent: () => import('./features/analytics/analytics.component').then(m => m.AnalyticsComponent) },
  { path: 'settings', canActivate: [authGuard], loadComponent: () => import('./features/settings/settings.component').then(m => m.SettingsComponent) },

  { path: '**', redirectTo: 'auth' }
];
