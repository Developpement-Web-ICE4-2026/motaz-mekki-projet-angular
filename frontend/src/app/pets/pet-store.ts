import { computed, inject, Injectable, signal } from '@angular/core';
import { tap } from 'rxjs';
import { Pet } from '../shared/models/pet.model';
import { PetDraft, PetService } from './pet.service';

@Injectable({ providedIn: 'root' })
export class PetStore {
  private readonly petList = signal<Pet[]>([]);
  private readonly selectedPetIdState = signal<number | null>(null);
  readonly pets = this.petList.asReadonly();
  readonly selectedPetId = this.selectedPetIdState.asReadonly();
  readonly selectedPet = computed(() => {
    const id = this.selectedPetIdState();
    return id === null ? undefined : this.petList().find((pet) => pet.id === id);
  });
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  private readonly service = inject(PetService);

  load(): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.service.list().subscribe({
      next: (pets) => this.petList.set(pets),
      error: () => this.errorMessage.set('Unable to load pets. Please try again.'),
      complete: () => this.loading.set(false),
    });
  }

  find(id: number): Pet | undefined {
    return this.pets().find((pet) => pet.id === id);
  }

  select(id: number): void {
    this.selectedPetIdState.set(id);
  }

  clearSelection(): void {
    this.selectedPetIdState.set(null);
  }

  loadOne(id: number): void {
    this.select(id);
    this.loading.set(true);
    this.errorMessage.set(null);
    this.service.get(id).subscribe({
      next: (pet) => {
        this.petList.update((pets) => pets.some((item) => item.id === pet.id)
          ? pets.map((item) => item.id === pet.id ? pet : item)
          : [...pets, pet]);
      },
      error: () => this.errorMessage.set('Unable to load the pet. Please try again.'),
      complete: () => this.loading.set(false),
    });
  }

  create(draft: PetDraft) {
    return this.service.create(draft).pipe(
      tap((pet) => {
        this.petList.update((pets) => [...pets, pet]);
        this.select(pet.id);
      }),
    );
  }

  update(id: number, draft: PetDraft) {
    return this.service.update(id, draft).pipe(
      tap((pet) => this.petList.update((pets) =>
        pets.map((item) => item.id === id ? pet : item))),
    );
  }

  delete(id: number) {
    return this.service.delete(id).pipe(
      tap(() => {
        this.petList.update((pets) => pets.filter((pet) => pet.id !== id));
        if (this.selectedPetIdState() === id) {
          this.clearSelection();
        }
      }),
    );
  }
}
