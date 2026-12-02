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
      weight_kg: null,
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
      weight_kg: null,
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

  it('filters records by type and inclusive date range, and clears the filters', async () => {
    const harness = await RouterTestingHarness.create('/pets/7/records');
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('/api/pets/7/health-records').flush([
      {
        id: 101,
        pet_id: 7,
        type: 'checkup',
        record_date: '2026-12-01',
        notes: 'First checkup',
      },
      {
        id: 102,
        pet_id: 7,
        type: 'vaccine',
        record_date: '2026-12-02',
        notes: 'Vaccine visit',
      },
      {
        id: 103,
        pet_id: 7,
        type: 'checkup',
        record_date: '2026-12-03',
        notes: 'Follow-up checkup',
      },
    ]);
    await harness.fixture.whenStable();

    const page = harness.routeNativeElement!;
    const type = page.querySelector<HTMLSelectElement>('#record-type-filter')!;
    type.value = 'checkup';
    type.dispatchEvent(new Event('change'));
    const fromDate = page.querySelector<HTMLInputElement>('#record-from-date')!;
    fromDate.value = '2026-12-01';
    fromDate.dispatchEvent(new Event('change'));
    const toDate = page.querySelector<HTMLInputElement>('#record-to-date')!;
    toDate.value = '2026-12-03';
    toDate.dispatchEvent(new Event('change'));
    harness.fixture.detectChanges();

    expect(page.textContent).toContain('First checkup');
    expect(page.textContent).toContain('Follow-up checkup');
    expect(page.textContent).not.toContain('Vaccine visit');

    fromDate.value = '2026-12-02';
    fromDate.dispatchEvent(new Event('change'));
    toDate.value = '2026-12-02';
    toDate.dispatchEvent(new Event('change'));
    harness.fixture.detectChanges();
    expect(page.textContent).toContain('No health records found');

    page.querySelector<HTMLButtonElement>('.no-results .clear-filters')!.click();
    harness.fixture.detectChanges();
    expect(page.textContent).toContain('Vaccine visit');
    expect(page.textContent).not.toContain('No health records found');
  });

  it('creates, edits, and deletes a record through the routed views', async () => {
    const harness = await RouterTestingHarness.create('/pets/7/records/new');
    const form = harness.routeNativeElement!;
    const type = form.querySelector<HTMLSelectElement>('#record-type')!;
    type.value = 'weight';
    type.dispatchEvent(new Event('change'));
    harness.fixture.detectChanges();
    const date = form.querySelector<HTMLInputElement>('#record-date')!;
    date.value = '2026-12-01';
    date.dispatchEvent(new Event('input'));
    const weight = form.querySelector<HTMLInputElement>('#record-weight')!;
    expect(weight).not.toBeNull();
    form.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    const http = TestBed.inject(HttpTestingController);
    expect(http.match((request) =>
      request.url === '/api/pets/7/health-records' && request.method === 'POST',
    )).toHaveLength(0);
    weight.value = '5.25';
    weight.dispatchEvent(new Event('input'));
    const notes = form.querySelector<HTMLTextAreaElement>('#record-notes')!;
    notes.value = 'First visit';
    notes.dispatchEvent(new Event('input'));
    form.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    const createRequest = http.expectOne((request) =>
      request.url === '/api/pets/7/health-records' && request.method === 'POST',
    );
    expect(createRequest.request.body).toEqual({
      type: 'weight',
      record_date: '2026-12-01',
      weight_kg: 5.25,
      notes: 'First visit',
    });
    createRequest.flush({
      id: 101,
      pet_id: 7,
      type: 'weight',
      record_date: '2026-12-01',
      weight_kg: 5.25,
      notes: 'First visit',
    });
    await harness.fixture.whenStable();

    http.expectOne('/api/pets/7/health-records').flush([{
      id: 101,
      pet_id: 7,
      type: 'weight',
      record_date: '2026-12-01',
      weight_kg: 5.25,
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
      type: 'weight',
      record_date: '2026-12-01',
      weight_kg: 5.25,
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
