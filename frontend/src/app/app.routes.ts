import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'pets' },
  {
    path: 'pets',
    loadComponent: () => import('./pets/pages/pet-list-page/pet-list-page').then((module) => module.PetListPage),
  },
  {
    path: 'pets/new',
    loadComponent: () => import('./pets/pages/pet-form-page/pet-form-page').then((module) => module.PetFormPage),
  },
  {
    path: 'pets/:id/edit',
    loadComponent: () => import('./pets/pages/pet-form-page/pet-form-page').then((module) => module.PetFormPage),
  },
  {
    path: 'pets/:id',
    loadComponent: () => import('./pets/pages/pet-detail-page/pet-detail-page').then((module) => module.PetDetailPage),
    children: [
      {
        path: 'records',
        loadComponent: () => import('./health-records/pages/health-record-list-page/health-record-list-page')
          .then((module) => module.HealthRecordListPage),
      },
      {
        path: 'records/new',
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
        loadComponent: () => import('./health-records/pages/health-record-form-page/health-record-form-page')
          .then((module) => module.HealthRecordFormPage),
      },
    ],
  },
  { path: '**', redirectTo: 'pets' },
];
