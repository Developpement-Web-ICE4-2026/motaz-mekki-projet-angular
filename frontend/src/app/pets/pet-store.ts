import { inject, Injectable, signal } from '@angular/core';
import { tap } from 'rxjs';
import { Pet } from '../shared/models/pet.model';
import { PetDraft, PetService } from './pet.service';

@Injectable({ providedIn: 'root' })
export class PetStore {
  private readonly petList = signal<Pet[]>([]);
  readonly pets = this.petList.asReadonly();
  private readonly service = inject(PetService);

  load(): void {
    this.service.list().subscribe((pets) => this.petList.set(pets));
  }

  find(id: number): Pet | undefined {
    return this.pets().find((pet) => pet.id === id);
  }

  loadOne(id: number): void {
    this.service.get(id).subscribe((pet) => {
      this.petList.update((pets) => pets.some((item) => item.id === pet.id)
        ? pets.map((item) => item.id === pet.id ? pet : item)
        : [...pets, pet]);
    });
  }

  create(draft: PetDraft) {
    return this.service.create(draft).pipe(
      tap((pet) => this.petList.update((pets) => [...pets, pet]),
    ));
  }

  update(id: number, draft: PetDraft) {
    return this.service.update(id, draft).pipe(
      tap((pet) => this.petList.update((pets) =>
        pets.map((item) => item.id === id ? pet : item))),
    );
  }

  delete(id: number) {
    return this.service.delete(id).pipe(
      tap(() => this.petList.update((pets) => pets.filter((pet) => pet.id !== id))),
    );
  }
}
