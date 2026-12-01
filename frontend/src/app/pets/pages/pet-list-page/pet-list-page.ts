import { Component, computed, inject, signal } from '@angular/core';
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
  readonly searchTerm = signal('');
  readonly speciesFilter = signal('');
  readonly breedFilter = signal('');
  readonly speciesOptions = computed(() => this.uniqueValues(
    this.store.pets().map((pet) => pet.species),
  ));
  readonly breedOptions = computed(() => {
    const species = this.speciesFilter().toLocaleLowerCase();
    return this.uniqueValues(this.store.pets()
      .filter((pet) => !species || pet.species.toLocaleLowerCase() === species)
      .map((pet) => pet.breed ?? ''));
  });
  readonly filteredPets = computed(() => {
    const query = this.searchTerm().trim().toLocaleLowerCase();
    const species = this.speciesFilter().toLocaleLowerCase();
    const breed = this.breedFilter().toLocaleLowerCase();

    return this.store.pets().filter((pet) =>
      (!query || [pet.name, pet.species, pet.breed ?? '']
        .some((value) => value.toLocaleLowerCase().includes(query))) &&
      (!species || pet.species.toLocaleLowerCase() === species) &&
      (!breed || pet.breed?.toLocaleLowerCase() === breed),
    );
  });

  constructor() {
    this.store.load();
  }

  onSearchInput(event: Event): void {
    if (event.target instanceof HTMLInputElement) {
      this.searchTerm.set(event.target.value);
    }
  }

  onSpeciesChange(event: Event): void {
    if (event.target instanceof HTMLSelectElement) {
      this.speciesFilter.set(event.target.value);
      this.breedFilter.set('');
    }
  }

  onBreedChange(event: Event): void {
    if (event.target instanceof HTMLSelectElement) {
      this.breedFilter.set(event.target.value);
    }
  }

  clearFilters(): void {
    this.searchTerm.set('');
    this.speciesFilter.set('');
    this.breedFilter.set('');
  }

  openPet(id: number): void {
    void this.router.navigate(['/pets', id]);
  }

  private uniqueValues(values: string[]): string[] {
    return [...new Set(values.map((value) => value.trim()).filter(Boolean))]
      .sort((left, right) => left.localeCompare(right));
  }
}
