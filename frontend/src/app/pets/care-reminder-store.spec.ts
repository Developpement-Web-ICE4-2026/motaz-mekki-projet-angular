import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CareReminder } from '../shared/models/care-reminder.model';
import { CareReminderStore } from './care-reminder-store';

describe('CareReminderStore', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
  });

  it('loads reminders per pet, creates reminders, and deletes them', () => {
    const store = TestBed.inject(CareReminderStore);
    const http = TestBed.inject(HttpTestingController);
    const loadedReminder: CareReminder = {
      id: 21,
      pet_id: 7,
      type: 'vaccine',
      due_date: '2027-01-15',
      notes: 'Booster',
    };

    store.loadForPet(7);
    http.expectOne('/api/pets/7/care-reminders').flush([loadedReminder]);

    store.create(8, { type: 'checkup', due_date: '2027-02-01', notes: null }).subscribe();
    http.expectOne('/api/pets/8/care-reminders').flush({
      id: 22,
      pet_id: 8,
      type: 'checkup',
      due_date: '2027-02-01',
      notes: null,
    });
    expect(store.forPet(8)).toHaveLength(1);

    store.delete(7, 21).subscribe();
    http.expectOne('/api/pets/7/care-reminders/21').flush(null, {
      status: 204,
      statusText: 'No Content',
    });
    expect(store.forPet(7)).toEqual([]);
    expect(store.forPet(8)).toHaveLength(1);
    http.verify();
  });
});
