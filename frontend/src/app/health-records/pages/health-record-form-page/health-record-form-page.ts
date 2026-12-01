import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { HealthRecordType } from '../../../shared/models/health-record.model';
import { HealthRecordDraft, HealthRecordStore } from '../../health-record-store';
import { parentPetId, parseId } from '../../health-record-route-context';

@Component({
  selector: 'app-health-record-form-page',
  imports: [ReactiveFormsModule, RouterLink],
  standalone: true,
  styleUrl: './health-record-form-page.scss',
  templateUrl: './health-record-form-page.html',
})
export class HealthRecordFormPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly store = inject(HealthRecordStore);
  readonly petId = parentPetId();
  private readonly rawRecordId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('recordId'))),
    { initialValue: null },
  );
  readonly isEdit = computed(() => this.rawRecordId() !== null);
  readonly record = computed(() => {
    const petId = this.petId();
    const recordId = parseId(this.rawRecordId());
    return petId === null || recordId === null ? undefined : this.store.find(petId, recordId);
  });
  readonly errorMessage = signal<string | null>(null);
  readonly form = new FormGroup({
    type: new FormControl<HealthRecordType>('checkup', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    record_date: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    notes: new FormControl('', { nonNullable: true }),
  });

  constructor() {
    effect(() => {
      const record = this.record();
      if (record) {
        this.form.reset({
          type: record.type,
          record_date: record.record_date,
          notes: record.notes ?? '',
        });
      }
    });
  }

  save(): void {
    const petId = this.petId();
    if (petId === null) {
      this.errorMessage.set('A valid pet ID is required.');
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (this.isEdit() && !this.record()) {
      this.errorMessage.set('The health record could not be found.');
      return;
    }

    const values = this.form.getRawValue();
    const draft: HealthRecordDraft = {
      ...values,
      notes: values.notes.trim() || null,
    };
    const recordId = parseId(this.rawRecordId());

    if (recordId === null) {
      this.store.create(petId, draft);
    } else {
      this.store.update(petId, recordId, draft);
    }

    void this.router.navigate(['/pets', petId, 'records']);
  }
}
