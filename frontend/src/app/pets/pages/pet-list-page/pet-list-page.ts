import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PetStore } from '../../pet-store';

@Component({
  selector: 'app-pet-list-page',
  imports: [RouterLink],
  standalone: true,
  styleUrl: './pet-list-page.scss',
  templateUrl: './pet-list-page.html',
})
export class PetListPage {
  readonly store = inject(PetStore);

  constructor() {
    this.store.load();
  }
}
