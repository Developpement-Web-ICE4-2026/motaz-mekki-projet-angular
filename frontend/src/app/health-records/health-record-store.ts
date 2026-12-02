import { computed, inject, Injectable, signal } from '@angular/core';
import { tap } from 'rxjs';
import { HealthRecord } from '../shared/models/health-record.model';
import { HealthRecordDraft as ServiceDraft, HealthRecordService } from './health-record.service';

export type HealthRecordDraft = ServiceDraft;

@Injectable({ providedIn: 'root' })
export class HealthRecordStore {
  private readonly recordList = signal<HealthRecord[]>([]);
  private readonly selectedRecordIdState = signal<{ petId: number; recordId: number } | null>(null);
  readonly records = this.recordList.asReadonly();
  readonly selectedRecordId = this.selectedRecordIdState.asReadonly();
  readonly selectedRecord = computed(() => {
    const selection = this.selectedRecordIdState();
    if (selection === null) {
      return undefined;
    }
    return this.recordList().find((record) =>
      record.pet_id === selection.petId && record.id === selection.recordId,
    );
  });
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  private readonly service = inject(HealthRecordService);
  private readonly loadedPetIds = new Set<number>();
  private readonly loadingPetIds = new Set<number>();

  loadForPet(petId: number): void {
    if (this.loadedPetIds.has(petId) || this.loadingPetIds.has(petId)) {
      return;
    }

    this.loadingPetIds.add(petId);
    this.loading.set(true);
    this.errorMessage.set(null);
    this.service.list(petId).subscribe({
      next: (records) => {
        this.recordList.update((current) =>
          [...current.filter((record) => record.pet_id !== petId), ...records],
        );
        this.loadedPetIds.add(petId);
      },
      error: () => {
        this.loadingPetIds.delete(petId);
        this.loading.set(false);
        this.errorMessage.set('Unable to load health records. Please try again.');
      },
      complete: () => {
        this.loadingPetIds.delete(petId);
        this.loading.set(false);
      },
    });
  }

  loadOne(petId: number, recordId: number): void {
    this.selectRecord(petId, recordId);
    this.loading.set(true);
    this.errorMessage.set(null);
    this.service.get(petId, recordId).subscribe({
      next: (record) => this.recordList.update((records) =>
        records.some((item) => item.pet_id === petId && item.id === recordId)
          ? records.map((item) => item.pet_id === petId && item.id === recordId ? record : item)
          : [...records, record]),
      error: () => this.errorMessage.set('Unable to load the health record. Please try again.'),
      complete: () => this.loading.set(false),
    });
  }

  forPet(petId: number): HealthRecord[] {
    return this.records().filter((record) => record.pet_id === petId);
  }

  find(petId: number, recordId: number): HealthRecord | undefined {
    return this.records().find((record) => record.pet_id === petId && record.id === recordId);
  }

  selectRecord(petId: number, recordId: number): void {
    this.selectedRecordIdState.set({ petId, recordId });
  }

  clearSelection(): void {
    this.selectedRecordIdState.set(null);
  }

  create(petId: number, draft: HealthRecordDraft) {
    return this.service.create(petId, draft).pipe(
      tap((record) => {
        this.recordList.update((records) => [...records, record]);
        this.selectRecord(record.pet_id, record.id);
      }),
    );
  }

  update(petId: number, recordId: number, draft: HealthRecordDraft) {
    return this.service.update(petId, recordId, draft).pipe(
      tap((record) => this.recordList.update((records) =>
        records.map((item) => item.id === recordId && item.pet_id === petId ? record : item),
      )),
    );
  }

  delete(petId: number, recordId: number) {
    return this.service.delete(petId, recordId).pipe(
      tap(() => {
        this.recordList.update((records) => records.filter(
          (record) => record.pet_id !== petId || record.id !== recordId,
        ));
        const selection = this.selectedRecordIdState();
        if (selection?.petId === petId && selection.recordId === recordId) {
          this.clearSelection();
        }
      }),
    );
  }
}
