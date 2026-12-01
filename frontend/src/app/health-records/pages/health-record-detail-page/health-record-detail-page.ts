import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';
import { HealthRecordStore } from '../../health-record-store';
import { parentPetId, parseId } from '../../health-record-route-context';

@Component({
  selector: 'app-health-record-detail-page',
  imports: [RouterLink],
  standalone: true,
  styleUrl: './health-record-detail-page.scss',
  templateUrl: './health-record-detail-page.html',
})
export class HealthRecordDetailPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly store = inject(HealthRecordStore);
  readonly petId = parentPetId();
  private readonly recordId = toSignal(
    this.route.paramMap.pipe(map((params) => parseId(params.get('recordId')))),
    { initialValue: null },
  );
  readonly record = computed(() => {
    const petId = this.petId();
    const recordId = this.recordId();
    return petId === null || recordId === null ? undefined : this.store.find(petId, recordId);
  });

  constructor() {
    const petId = this.petId();
    const recordId = this.recordId();
    if (petId !== null && recordId !== null && !this.record()) {
      this.store.loadOne(petId, recordId);
    }
  }

  deleteRecord(): void {
    const petId = this.petId();
    const record = this.record();
    if (petId === null || !record) {
      throw new Error('The requested health record is not available');
    }

    this.store.delete(petId, record.id).subscribe({
      next: () => void this.router.navigate(['/pets', petId, 'records']),
      error: () => this.store.errorMessage.set('Unable to delete the health record. Please try again.'),
    });
  }
}
