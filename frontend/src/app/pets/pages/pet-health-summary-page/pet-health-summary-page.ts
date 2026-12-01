import { Component, computed, effect, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { HealthRecordStore } from '../../../health-records/health-record-store';
import { HealthRecord } from '../../../shared/models/health-record.model';
import { PetWeightPipe } from '../../../shared/pipes/pet-weight.pipe';
import { PetStore } from '../../pet-store';

@Component({
  selector: 'app-pet-health-summary-page',
  imports: [DatePipe, RouterLink, PetWeightPipe],
  standalone: true,
  styleUrl: './pet-health-summary-page.scss',
  templateUrl: './pet-health-summary-page.html',
})
export class PetHealthSummaryPage {
  readonly today = new Date();
  readonly petStore = inject(PetStore);
  readonly recordStore = inject(HealthRecordStore);
  readonly petId = toSignal(
    inject(ActivatedRoute).paramMap.pipe(map((params) => parsePetId(params.get('id')))),
    { initialValue: null },
  );
  readonly records = computed(() => {
    const petId = this.petId();
    return petId === null
      ? []
      : this.recordStore.forPet(petId).slice().sort((a, b) =>
        b.record_date.localeCompare(a.record_date) || b.id - a.id,
      );
  });

  constructor() {
    effect(() => {
      const petId = this.petId();
      if (petId !== null) {
        this.petStore.loadOne(petId);
        this.recordStore.loadForPet(petId);
      }
    });
  }

  printSummary(): void {
    window.print();
  }
}

function parsePetId(value: string | null): number | null {
  if (value === null) {
    return null;
  }

  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}
