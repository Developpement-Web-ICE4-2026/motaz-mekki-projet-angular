import { Injectable, signal } from '@angular/core';
import { HealthRecord, HealthRecordType } from '../shared/models/health-record.model';

export type HealthRecordDraft = {
  type: HealthRecordType;
  record_date: string;
  notes: string | null;
};

@Injectable({ providedIn: 'root' })
export class HealthRecordStore {
  private readonly recordList = signal<HealthRecord[]>([]);
  readonly records = this.recordList.asReadonly();
  private nextId = 1;

  forPet(petId: number): HealthRecord[] {
    return this.records().filter((record) => record.pet_id === petId);
  }

  find(petId: number, recordId: number): HealthRecord | undefined {
    return this.records().find((record) => record.pet_id === petId && record.id === recordId);
  }

  create(petId: number, draft: HealthRecordDraft): HealthRecord {
    const record = { id: this.nextId++, pet_id: petId, ...draft };
    this.recordList.update((records) => [...records, record]);
    return record;
  }

  update(petId: number, recordId: number, draft: HealthRecordDraft): HealthRecord {
    const existing = this.find(petId, recordId);
    if (!existing) {
      throw new Error(`Health record ${recordId} not found for pet ${petId}`);
    }

    const updated = { ...existing, ...draft };
    this.recordList.update((records) => records.map((record) => record.id === recordId ? updated : record));
    return updated;
  }

  delete(petId: number, recordId: number): void {
    if (!this.find(petId, recordId)) {
      throw new Error(`Health record ${recordId} not found for pet ${petId}`);
    }

    this.recordList.update((records) => records.filter(
      (record) => record.pet_id !== petId || record.id !== recordId,
    ));
  }
}
