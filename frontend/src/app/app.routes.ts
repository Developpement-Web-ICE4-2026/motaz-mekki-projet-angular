import { Routes } from '@angular/router';
import { authGuard } from './auth/auth.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'pets' },
  {
    path: 'pets',
    canActivate: [authGuard],
    loadComponent: () => import('./pets/pages/pet-list-page/pet-list-page').then((module) => module.PetListPage),
  },
  {
    path: 'pets/new',
    canActivate: [authGuard],
    loadComponent: () => import('./pets/pages/pet-form-page/pet-form-page').then((module) => module.PetFormPage),
  },
  {
    path: 'pets/:id/summary',
    canActivate: [authGuard],
    loadComponent: () => import('./pets/pages/pet-health-summary-page/pet-health-summary-page')
      .then((module) => module.PetHealthSummaryPage),
  },
  {
    path: 'pets/:id/edit',
    canActivate: [authGuard],
    loadComponent: () => import('./pets/pages/pet-form-page/pet-form-page').then((module) => module.PetFormPage),
  },
  {
    path: 'pets/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./pets/pages/pet-detail-page/pet-detail-page').then((module) => module.PetDetailPage),
    children: [
      {
        path: 'records',
        loadComponent: () => import('./health-records/pages/health-record-list-page/health-record-list-page')
          .then((module) => module.HealthRecordListPage),
      },
      {
        path: 'records/new',
        canActivate: [authGuard],
        loadComponent: () => import('./health-records/pages/health-record-form-page/health-record-form-page')
          .then((module) => module.HealthRecordFormPage),
      },
      {
        path: 'records/:recordId',
        loadComponent: () => import('./health-records/pages/health-record-detail-page/health-record-detail-page')
          .then((module) => module.HealthRecordDetailPage),
      },
      {
        path: 'records/:recordId/edit',
        canActivate: [authGuard],
        loadComponent: () => import('./health-records/pages/health-record-form-page/health-record-form-page')
          .then((module) => module.HealthRecordFormPage),
      },
    ],
  },
  {
    path: 'login',
    loadComponent: () => import('./auth/pages/login-page/login-page').then((module) => module.LoginPage),
  },
  { path: '**', redirectTo: 'pets' },
];
