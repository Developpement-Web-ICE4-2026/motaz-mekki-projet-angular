import { Component, computed, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink, RouterOutlet } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { PetStore } from '../../pet-store';
import { PetWeightPipe } from '../../../shared/pipes/pet-weight.pipe';
import { CareReminderType } from '../../../shared/models/care-reminder.model';
import { CareReminderStore } from '../../care-reminder-store';
import { HealthRecordStore } from '../../../health-records/health-record-store';
import { HealthRecord } from '../../../shared/models/health-record.model';

@Component({
  selector: 'app-pet-detail-page',
  imports: [DecimalPipe, ReactiveFormsModule, RouterLink, RouterOutlet, PetWeightPipe],
  standalone: true,
  styleUrl: './pet-detail-page.scss',
  templateUrl: './pet-detail-page.html',
})
export class PetDetailPage {
  private readonly store = inject(PetStore);
  readonly recordStore = inject(HealthRecordStore);
  readonly reminderStore = inject(CareReminderStore);
  readonly weightHistory = computed(() => {
    const petId = Number(this.petId());
    return this.recordStore.forPet(petId)
      .filter((record): record is HealthRecord & { weight_kg: number } =>
        record.type === 'weight' && record.weight_kg !== null,
      )
      .sort((a, b) => b.record_date.localeCompare(a.record_date) || b.id - a.id);
  });
  readonly weightTrend = computed(() => {
    const [latest, previous] = this.weightHistory();
    return latest && previous
      ? {
        changeKg: latest.weight_kg - previous.weight_kg,
        previousDate: previous.record_date,
      }
      : null;
  });
  readonly reminderForm = new FormGroup({
    type: new FormControl<CareReminderType>('vaccine', { nonNullable: true, validators: [Validators.required] }),
    due_date: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    notes: new FormControl('', { nonNullable: true }),
  });
  readonly today = (() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  })();
  readonly reminderError = this.reminderStore.errorMessage;
  readonly petId = toSignal(
    inject(ActivatedRoute).paramMap.pipe(map((params) => params.get('id'))),
    { initialValue: null },
  );

  constructor() {
    inject(ActivatedRoute).paramMap.subscribe((params) => {
      const id = Number(params.get('id'));
      if (Number.isInteger(id) && id > 0) {
        this.store.loadOne(id);
        this.recordStore.loadForPet(id);
        this.reminderStore.loadForPet(id);
      }
    });
  }

  isOverdue(dueDate: string): boolean {
    return dueDate < this.today;
  }

  addReminder(): void {
    const petId = Number(this.petId());
    if (!Number.isInteger(petId) || petId <= 0) return;
    if (this.reminderForm.invalid) {
      this.reminderForm.markAllAsTouched();
      return;
    }

    this.reminderError.set(null);
    const values = this.reminderForm.getRawValue();
    this.reminderStore.create(petId, {
      ...values,
      notes: values.notes.trim() || null,
    }).subscribe({
      next: () => this.reminderForm.reset({ type: 'vaccine', due_date: '', notes: '' }),
      error: () => this.reminderError.set('Unable to save the care reminder. Please try again.'),
    });
  }

  removeReminder(petId: number, reminderId: number): void {
    this.reminderError.set(null);
    this.reminderStore.delete(petId, reminderId).subscribe({
      error: () => this.reminderError.set('Unable to delete the care reminder. Please try again.'),
    });
  }
}
