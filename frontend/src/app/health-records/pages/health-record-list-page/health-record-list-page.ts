import { Component, computed, effect, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { HealthRecordCardComponent } from '../../../shared/components/health-record-card/health-record-card';
import { HealthRecordType } from '../../../shared/models/health-record.model';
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
  readonly typeFilter = signal<HealthRecordType | ''>('');
  readonly fromDate = signal('');
  readonly toDate = signal('');
  readonly filteredRecords = computed(() => {
    const type = this.typeFilter();
    const fromDate = this.fromDate();
    const toDate = this.toDate();

    return this.records().filter((record) =>
      (!type || record.type === type) &&
      (!fromDate || record.record_date >= fromDate) &&
      (!toDate || record.record_date <= toDate),
    );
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

  clearFilters(): void {
    this.typeFilter.set('');
    this.fromDate.set('');
    this.toDate.set('');
  }

  onTypeChange(event: Event): void {
    if (event.target instanceof HTMLSelectElement) {
      const value = event.target.value;
      if (value === '' || value === 'checkup' || value === 'vaccine' || value === 'weight' || value === 'note') {
        this.typeFilter.set(value);
      }
    }
  }

  onFromDateChange(event: Event): void {
    if (event.target instanceof HTMLInputElement) {
      this.fromDate.set(event.target.value);
    }
  }

  onToDateChange(event: Event): void {
    if (event.target instanceof HTMLInputElement) {
      this.toDate.set(event.target.value);
    }
  }

  private requirePetId(): number {
    const petId = this.petId();
    if (petId === null) {
      throw new Error('A valid pet ID is required to manage health records');
    }
    return petId;
  }
}
