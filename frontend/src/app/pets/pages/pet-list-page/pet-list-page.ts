import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { PetStore } from '../../pet-store';
import { PetCardComponent } from '../../../shared/components/pet-card/pet-card';

@Component({
  selector: 'app-pet-list-page',
  imports: [RouterLink, PetCardComponent],
  standalone: true,
  styleUrl: './pet-list-page.scss',
  templateUrl: './pet-list-page.html',
})
export class PetListPage {
  readonly store = inject(PetStore);
  private readonly router = inject(Router);

  constructor() {
    this.store.load();
  }

  openPet(id: number): void {
    void this.router.navigate(['/pets', id]);
  }
}
