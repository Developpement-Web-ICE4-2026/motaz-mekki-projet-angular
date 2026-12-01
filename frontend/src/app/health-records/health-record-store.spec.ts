import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { HealthRecordStore } from './health-record-store';

describe('HealthRecordStore', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
  });

  it('creates, updates, filters, and deletes records by pet', () => {
    const store = TestBed.inject(HealthRecordStore);
    const record = store.create(7, {
      type: 'checkup',
      record_date: '2026-12-01',
      notes: null,
    });
    store.create(8, {
      type: 'vaccine',
      record_date: '2026-12-02',
      notes: null,
    });
    store.update(7, record.id, {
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

    store.delete(7, record.id);
    expect(store.forPet(7)).toEqual([]);
    expect(store.forPet(8)).toHaveLength(1);
  });
});
