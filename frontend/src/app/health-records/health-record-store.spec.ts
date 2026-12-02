import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { HealthRecordStore } from './health-record-store';

describe('HealthRecordStore', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
  });

  it('creates, updates, filters, and deletes records by pet', () => {
    const store = TestBed.inject(HealthRecordStore);
    const http = TestBed.inject(HttpTestingController);
    let record: any;
    store.create(7, {
      type: 'checkup',
      record_date: '2026-12-01',
      weight_kg: null,
      notes: null,
    }).subscribe((saved) => record = saved);
    http.expectOne('/api/pets/7/health-records').flush({
      id: 101,
      pet_id: 7,
      type: 'checkup',
      record_date: '2026-12-01',
      notes: null,
    });

    let secondRecord: any;
    store.create(8, {
      type: 'vaccine',
      record_date: '2026-12-02',
      weight_kg: null,
      notes: null,
    }).subscribe((saved) => secondRecord = saved);
    http.expectOne('/api/pets/8/health-records').flush({
      id: 102,
      pet_id: 8,
      type: 'vaccine',
      record_date: '2026-12-02',
      notes: null,
    });

    store.update(7, record.id, {
      type: 'note',
      record_date: '2026-12-03',
      weight_kg: null,
      notes: 'Updated',
    }).subscribe();
    http.expectOne('/api/pets/7/health-records/101').flush({
      ...record,
      type: 'note',
      record_date: '2026-12-03',
      notes: 'Updated',
    });

    expect(store.forPet(7)).toEqual([{
      ...record,
      type: 'note',
      record_date: '2026-12-03',
      notes: 'Updated',
    }]);

    store.delete(7, record.id).subscribe();
    http.expectOne('/api/pets/7/health-records/101').flush(null, { status: 204, statusText: 'No Content' });
    expect(store.forPet(7)).toEqual([]);
    expect(store.forPet(8)).toHaveLength(1);
    expect(secondRecord.pet_id).toBe(8);
  });
});
