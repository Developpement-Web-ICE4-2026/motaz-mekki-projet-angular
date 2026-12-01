import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { Pet } from '../../../shared/models/pet.model';
import {
  nonWhitespaceValidator,
  notFutureDateValidator,
} from '../../../shared/validators/form-validators';
import { PetDraft } from '../../pet.service';
import { PetStore } from '../../pet-store';

@Component({
  selector: 'app-pet-form-page',
  imports: [ReactiveFormsModule, RouterLink],
  standalone: true,
  styleUrl: './pet-form-page.scss',
  templateUrl: './pet-form-page.html',
})
export class PetFormPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly store = inject(PetStore);
  private readonly rawPetId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('id'))),
    { initialValue: null },
  );
  readonly isEdit = computed(() => this.rawPetId() !== null);
  readonly pet = computed(() => {
    const rawId = this.rawPetId();
    const id = rawId === null ? null : Number(rawId);
    return id !== null && Number.isInteger(id) && id > 0 ? this.store.find(id) : undefined;
  });
  readonly errorMessage = signal<string | null>(null);
  readonly form = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, nonWhitespaceValidator],
    }),
    species: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, nonWhitespaceValidator],
    }),
    breed: new FormControl('', { nonNullable: true }),
    birth_date: new FormControl('', { nonNullable: true, validators: [notFutureDateValidator] }),
    weight_kg: new FormControl<number | null>(null, { validators: [Validators.min(0.001)] }),
  });

  constructor() {
    this.route.paramMap.subscribe((params) => {
      const id = Number(params.get('id'));
      if (Number.isInteger(id) && id > 0) {
        this.store.loadOne(id);
      }
    });

    effect(() => {
      const pet = this.pet();
      if (pet) {
        this.form.reset({
          name: pet.name,
          species: pet.species,
          breed: pet.breed ?? '',
          birth_date: pet.birth_date ?? '',
          weight_kg: pet.weight_kg,
        });
      }
    });
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const rawId = this.rawPetId();
    const id = rawId === null ? null : Number(rawId);
    if (rawId !== null && (!Number.isInteger(id) || id === null || id < 1 || !this.pet())) {
      this.errorMessage.set('The pet could not be found.');
      return;
    }

    const values = this.form.getRawValue();
    const draft: PetDraft = {
      name: values.name.trim(),
      species: values.species.trim(),
      breed: values.breed.trim() || null,
      birth_date: values.birth_date || null,
      weight_kg: values.weight_kg,
    };

    const request = id === null ? this.store.create(draft) : this.store.update(id, draft);
    request.subscribe({
      next: (pet: Pet) => void this.router.navigate(['/pets', pet.id]),
      error: () => this.errorMessage.set('Unable to save the pet. Please try again.'),
    });
  }
}
