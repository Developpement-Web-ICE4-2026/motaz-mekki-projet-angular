import { inject, Injectable, signal } from '@angular/core';
import { HealthRecord } from '../shared/models/health-record.model';
import { HealthRecordDraft as ServiceDraft, HealthRecordService } from './health-record.service';

export type HealthRecordDraft = ServiceDraft;

@Injectable({ providedIn: 'root' })
export class HealthRecordStore {
  private readonly recordList = signal<HealthRecord[]>([]);
  readonly records = this.recordList.asReadonly();
  private readonly service = inject(HealthRecordService);
  private nextId = 1;

  loadForPet(petId: number): void {
    this.service.list(petId).subscribe((records) => {
      this.recordList.update((current) =>
        [...current.filter((record) => record.pet_id !== petId), ...records],
      );
    });
  }

  forPet(petId: number): HealthRecord[] {
    return this.records().filter((record) => record.pet_id === petId);
  }

  find(petId: number, recordId: number): HealthRecord | undefined {
    return this.records().find((record) => record.pet_id === petId && record.id === recordId);
  }

  create(petId: number, draft: HealthRecordDraft) {
    const record = { id: this.nextId++, pet_id: petId, ...draft };
    this.recordList.update((records) => [...records, record]);
    this.service.create(petId, draft).subscribe({
      next: (saved) => this.recordList.update((records) =>
        records.map((item) => item.id === record.id ? saved : item)),
    });
    return record;
  }

  update(petId: number, recordId: number, draft: HealthRecordDraft) {
    const existing = this.find(petId, recordId);
    if (!existing) {
      throw new Error(`Health record ${recordId} not found for pet ${petId}`);
    }
    const updated = { ...existing, ...draft };
    this.recordList.update((records) =>
      records.map((item) => item.id === recordId ? updated : item));
    this.service.update(petId, recordId, draft).subscribe();
    return updated;
  }

  delete(petId: number, recordId: number) {
    if (!this.find(petId, recordId)) {
      throw new Error(`Health record ${recordId} not found for pet ${petId}`);
    }
    this.recordList.update((records) => records.filter(
        (record) => record.pet_id !== petId || record.id !== recordId,
      ));
    this.service.delete(petId, recordId).subscribe();
  }
}
