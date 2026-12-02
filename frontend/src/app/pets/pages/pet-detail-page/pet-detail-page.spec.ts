import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { RouterTestingHarness } from '@angular/router/testing';
import { TestBed } from '@angular/core/testing';
import { routes } from '../../../app.routes';
import { AuthService } from '../../../auth/auth.service';

describe('Pet routes', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    TestBed.inject(AuthService).setSession('test-token', new Date(Date.now() + 60_000).toISOString());
  });

  it('renders the pet list at /pets', async () => {
    const harness = await RouterTestingHarness.create('/pets');

    expect(harness.routeNativeElement?.textContent).toContain('Your pets');
  });

  it('reads the id and renders the selected pet for direct navigation', async () => {
    const harness = await RouterTestingHarness.create('/pets/42');
    const http = TestBed.inject(HttpTestingController);

    http.expectOne('/api/pets/42').flush({
      id: 42,
      name: 'Milo',
      species: 'Cat',
      breed: null,
      birth_date: null,
      weight_kg: 4.5,
    });
    http.expectOne('/api/pets/42/health-records').flush([
      {
        id: 8,
        pet_id: 42,
        type: 'weight',
        record_date: '2026-11-01',
        weight_kg: 4,
        notes: null,
      },
      {
        id: 9,
        pet_id: 42,
        type: 'weight',
        record_date: '2026-12-01',
        weight_kg: 4.5,
        notes: null,
      },
    ]);
    http.expectOne('/api/pets/42/care-reminders').flush([]);
    await harness.fixture.whenStable();

    expect(harness.routeNativeElement?.textContent).toContain('Selected pet ID: 42');
    expect(harness.routeNativeElement?.textContent).toContain('Weight history');
    expect(harness.routeNativeElement?.textContent).toContain('+0.5 kg since 2026-11-01');
    expect(harness.routeNativeElement?.textContent).toContain('4.5 kg');
  });

  it('loads the pet profile and health records for the printable summary', async () => {
    const harness = await RouterTestingHarness.create('/pets/42/summary');
    const http = TestBed.inject(HttpTestingController);
    const printButton = harness.routeNativeElement?.querySelector<HTMLButtonElement>('button')!;

    expect(printButton.disabled).toBe(true);

    http.expectOne('/api/pets/42').flush({
      id: 42,
      name: 'Milo',
      species: 'Cat',
      breed: 'Tabby',
      birth_date: '2021-04-12',
      weight_kg: 4.5,
    });
    http.expectOne('/api/pets/42/health-records').flush([{
      id: 7,
      pet_id: 42,
      type: 'vaccine',
      record_date: '2025-03-10',
      notes: 'Booster administered',
    }]);
    await harness.fixture.whenStable();

    expect(harness.routeNativeElement?.textContent).toContain("Milo's health summary");
    expect(harness.routeNativeElement?.textContent).toContain('Tabby');
    expect(harness.routeNativeElement?.textContent).toContain('Booster administered');
    expect(harness.routeNativeElement?.querySelector('button')?.textContent).toContain('Print summary');
    expect(printButton.disabled).toBe(false);
  });

  it('shows validation feedback and does not submit an invalid pet form', async () => {
    const harness = await RouterTestingHarness.create('/pets/new');
    const name = harness.routeNativeElement?.querySelector<HTMLInputElement>('#pet-name')!;
    name.value = '   ';
    name.dispatchEvent(new Event('input'));
    harness.routeNativeElement?.querySelector<HTMLButtonElement>('button[type="submit"]')?.click();
    await harness.fixture.whenStable();

    expect(harness.routeNativeElement?.textContent).toContain('Enter a name.');
    expect(harness.routeNativeElement?.textContent).toContain('Enter a species.');
    TestBed.inject(HttpTestingController).expectNone('/api/pets');
  });

  it('creates a pet with valid form data', async () => {
    const harness = await RouterTestingHarness.create('/pets/new');
    const name = harness.routeNativeElement?.querySelector<HTMLInputElement>('#pet-name')!;
    name.value = 'Milo';
    name.dispatchEvent(new Event('input'));
    const species = harness.routeNativeElement?.querySelector<HTMLInputElement>('#pet-species')!;
    species.value = 'Cat';
    species.dispatchEvent(new Event('input'));
    harness.routeNativeElement?.querySelector<HTMLButtonElement>('button[type="submit"]')?.click();

    const http = TestBed.inject(HttpTestingController);
    const request = http.expectOne('/api/pets');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      name: 'Milo',
      species: 'Cat',
      breed: null,
      birth_date: null,
      weight_kg: null,
    });
    request.flush({
      id: 12,
      name: 'Milo',
      species: 'Cat',
      breed: null,
      birth_date: null,
      weight_kg: null,
    });
    await harness.fixture.whenStable();

    expect(harness.routeNativeElement?.textContent).toContain('Selected pet ID: 12');
    http.expectOne('/api/pets/12').flush({
      id: 12,
      name: 'Milo',
      species: 'Cat',
      breed: null,
      birth_date: null,
      weight_kg: null,
    });
  });

  it('loads and updates a pet through the edit form', async () => {
    const harness = await RouterTestingHarness.create('/pets/12/edit');
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('/api/pets/12').flush({
      id: 12,
      name: 'Milo',
      species: 'Cat',
      breed: null,
      birth_date: null,
      weight_kg: null,
    });
    await harness.fixture.whenStable();

    const name = harness.routeNativeElement?.querySelector<HTMLInputElement>('#pet-name')!;
    expect(name.value).toBe('Milo');
    name.value = 'Milo II';
    name.dispatchEvent(new Event('input'));
    harness.routeNativeElement?.querySelector<HTMLButtonElement>('button[type="submit"]')?.click();

    const request = http.expectOne('/api/pets/12');
    expect(request.request.method).toBe('PUT');
    request.flush({
      id: 12,
      name: 'Milo II',
      species: 'Cat',
      breed: null,
      birth_date: null,
      weight_kg: null,
    });
    await harness.fixture.whenStable();

    expect(harness.routeNativeElement?.textContent).toContain('Milo II');
  });
});
