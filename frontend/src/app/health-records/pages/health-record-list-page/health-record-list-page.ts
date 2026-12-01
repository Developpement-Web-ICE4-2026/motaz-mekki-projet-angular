import { Component, computed, effect, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { HealthRecordCardComponent } from '../../../shared/components/health-record-card/health-record-card';
import { HealthRecordStore } from '../../health-record-store';
import { parentPetId } from '../../health-record-route-context';

@Component({
  selector: 'app-health-record-list-page',
  imports: [HealthRecordCardComponent, RouterLink],
  standalone: true,
  styleUrl: './health-record-list-page.scss',
  templateUrl: './health-record-list-page.html',
})
export class HealthRecordListPage {
  private readonly router = inject(Router);
  private readonly store = inject(HealthRecordStore);
  readonly petId = parentPetId();
  readonly records = computed(() => {
    const petId = this.petId();
    return petId === null ? [] : this.store.forPet(petId);
  });

  constructor() {
    effect(() => {
      const petId = this.petId();
      if (petId !== null) {
        this.store.loadForPet(petId);
      }
    });
  }

  editRecord(recordId: number): void {
    const petId = this.requirePetId();
    void this.router.navigate(['/pets', petId, 'records', recordId, 'edit']);
  }

  viewRecord(recordId: number): void {
    const petId = this.requirePetId();
    void this.router.navigate(['/pets', petId, 'records', recordId]);
  }

  deleteRecord(recordId: number): void {
    this.store.delete(this.requirePetId(), recordId).subscribe({
      error: () => this.store.errorMessage.set('Unable to delete the health record. Please try again.'),
    });
  }

  private requirePetId(): number {
    const petId = this.petId();
    if (petId === null) {
      throw new Error('A valid pet ID is required to manage health records');
    }
    return petId;
  }
}
