import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'pets' },
  {
    path: 'pets',
    loadComponent: () => import('./pets/pages/pet-list-page/pet-list-page').then((module) => module.PetListPage),
  },
  {
    path: 'pets/:id',
    loadComponent: () => import('./pets/pages/pet-detail-page/pet-detail-page').then((module) => module.PetDetailPage),
  },
  { path: '**', redirectTo: 'pets' },
];
