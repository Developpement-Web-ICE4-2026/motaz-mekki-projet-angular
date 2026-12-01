import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { RouterTestingHarness } from '@angular/router/testing';
import { TestBed } from '@angular/core/testing';
import { routes } from '../../../app.routes';
import { HealthRecordStore } from '../../health-record-store';
import { AuthService } from '../../../auth/auth.service';

describe('HealthRecordListPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    TestBed.inject(AuthService).setSession('test-token', new Date(Date.now() + 60_000).toISOString());
  });

  it('shows only records associated with the pet in the route', async () => {
    const store = TestBed.inject(HealthRecordStore);
    store.create(7, {
      type: 'checkup',
      record_date: '2026-12-01',
      notes: 'For Milo',
    }).subscribe();
    let http = TestBed.inject(HttpTestingController);
    http.expectOne('/api/pets/7/health-records').flush({
      id: 101,
      pet_id: 7,
      type: 'checkup',
      record_date: '2026-12-01',
      notes: 'For Milo',
    });
    store.create(8, {
      type: 'vaccine',
      record_date: '2026-12-02',
      notes: 'For Rex',
    }).subscribe();
    http.expectOne('/api/pets/8/health-records').flush({
      id: 102,
      pet_id: 8,
      type: 'vaccine',
      record_date: '2026-12-02',
      notes: 'For Rex',
    });
    const harness = await RouterTestingHarness.create('/pets/7/records');
    http = TestBed.inject(HttpTestingController);
    http.expectOne('/api/pets/7/health-records').flush([{
      id: 101,
      pet_id: 7,
      type: 'checkup',
      record_date: '2026-12-01',
      notes: 'For Milo',
    }]);
    await harness.fixture.whenStable();

    expect(harness.routeNativeElement?.textContent).toContain('For Milo');
    expect(harness.routeNativeElement?.textContent).not.toContain('For Rex');
  });

  it('creates, edits, and deletes a record through the routed views', async () => {
    const harness = await RouterTestingHarness.create('/pets/7/records/new');
    const form = harness.routeNativeElement!;
    const type = form.querySelector<HTMLSelectElement>('#record-type')!;
    type.value = 'vaccine';
    type.dispatchEvent(new Event('change'));
    const date = form.querySelector<HTMLInputElement>('#record-date')!;
    date.value = '2026-12-01';
    date.dispatchEvent(new Event('input'));
    const notes = form.querySelector<HTMLTextAreaElement>('#record-notes')!;
    notes.value = 'First visit';
    notes.dispatchEvent(new Event('input'));
    form.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('/api/pets/7/health-records').flush({
      id: 101,
      pet_id: 7,
      type: 'vaccine',
      record_date: '2026-12-01',
      notes: 'First visit',
    });
    await harness.fixture.whenStable();

    http.expectOne('/api/pets/7/health-records').flush([{
      id: 101,
      pet_id: 7,
      type: 'vaccine',
      record_date: '2026-12-01',
      notes: 'First visit',
    }]);
    await harness.fixture.whenStable();
    expect(harness.routeNativeElement?.textContent).toContain('First visit');

    harness.routeNativeElement?.querySelector<HTMLButtonElement>('.record-actions button')?.click();
    await harness.fixture.whenStable();
    const editForm = harness.routeNativeElement!;
    const editedNotes = editForm.querySelector<HTMLTextAreaElement>('#record-notes')!;
    editedNotes.value = 'Updated visit';
    editedNotes.dispatchEvent(new Event('input'));
    editForm.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    http.expectOne('/api/pets/7/health-records/101').flush({
      id: 101,
      pet_id: 7,
      type: 'vaccine',
      record_date: '2026-12-01',
      notes: 'Updated visit',
    });
    http.expectOne('/api/pets/7').flush({
      id: 7,
      name: 'Milo',
      species: 'Cat',
      breed: null,
      birth_date: null,
      weight_kg: null,
    });
    await harness.fixture.whenStable();

    expect(harness.routeNativeElement?.textContent).toContain('Updated visit');
    harness.routeNativeElement?.querySelector<HTMLButtonElement>('.actions .danger')?.click();
    http.expectOne('/api/pets/7/health-records/101')
      .flush(null, { status: 204, statusText: 'No Content' });
    await harness.fixture.whenStable();
    harness.fixture.detectChanges();

    expect(harness.routeNativeElement?.textContent).toContain('No health records yet');
  });
});
