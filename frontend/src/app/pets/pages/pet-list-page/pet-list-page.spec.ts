import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { TestBed } from '@angular/core/testing';
import { PetListPage } from './pet-list-page';

describe('PetListPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([{ path: 'pets', component: PetListPage }]),
      ],
    }).compileComponents();
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('searches and filters pets, then clears the filters', async () => {
    const harness = await RouterTestingHarness.create('/pets');
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('/api/pets').flush([
      { id: 1, name: 'Milo', species: 'Cat', breed: 'Siamese', birth_date: null, weight_kg: 4 },
      { id: 2, name: 'Luna', species: 'Cat', breed: 'Maine Coon', birth_date: null, weight_kg: 5 },
      { id: 3, name: 'Rex', species: 'Dog', breed: 'Siamese', birth_date: null, weight_kg: 20 },
    ]);
    await harness.fixture.whenStable();

    const root = harness.routeNativeElement!;
    const search = root.querySelector<HTMLInputElement>('#pet-search')!;
    search.value = 'SIAMESE';
    search.dispatchEvent(new Event('input'));
    harness.fixture.detectChanges();

    expect(root.querySelectorAll('app-pet-card')).toHaveLength(2);

    search.value = '';
    search.dispatchEvent(new Event('input'));
    root.querySelector<HTMLSelectElement>('#species-filter')!.value = 'Cat';
    root.querySelector<HTMLSelectElement>('#species-filter')!.dispatchEvent(new Event('change'));
    harness.fixture.detectChanges();
    expect(root.querySelectorAll('app-pet-card')).toHaveLength(2);

    root.querySelector<HTMLSelectElement>('#breed-filter')!.value = 'Maine Coon';
    root.querySelector<HTMLSelectElement>('#breed-filter')!.dispatchEvent(new Event('change'));
    harness.fixture.detectChanges();
    expect(root.querySelectorAll('app-pet-card')).toHaveLength(1);
    expect(root.textContent).toContain('Luna');

    root.querySelector<HTMLButtonElement>('.clear-filters')!.click();
    harness.fixture.detectChanges();
    expect(root.querySelectorAll('app-pet-card')).toHaveLength(3);
  });

  it('shows a clear no-results state for unmatched searches', async () => {
    const harness = await RouterTestingHarness.create('/pets');
    TestBed.inject(HttpTestingController).expectOne('/api/pets').flush([
      { id: 1, name: 'Milo', species: 'Cat', breed: null, birth_date: null, weight_kg: null },
    ]);
    await harness.fixture.whenStable();

    const root = harness.routeNativeElement!;
    const search = root.querySelector<HTMLInputElement>('#pet-search')!;
    search.value = 'unknown';
    search.dispatchEvent(new Event('input'));
    harness.fixture.detectChanges();

    expect(root.querySelector('[role="status"]')?.textContent).toContain('No pets found');
    expect(root.querySelectorAll('app-pet-card')).toHaveLength(0);
  });
});
