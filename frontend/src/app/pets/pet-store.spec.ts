import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { PetStore } from './pet-store';

describe('PetStore', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
  });

  it('reactively tracks collections and the selected pet through CRUD operations', () => {
    const store = TestBed.inject(PetStore);
    const http = TestBed.inject(HttpTestingController);

    store.create({
      name: 'Milo',
      species: 'Cat',
      breed: null,
      birth_date: null,
      weight_kg: 4,
    }).subscribe();
    http.expectOne('/api/pets').flush({
      id: 12,
      name: 'Milo',
      species: 'Cat',
      breed: null,
      birth_date: null,
      weight_kg: 4,
    });

    expect(store.pets()).toHaveLength(1);
    expect(store.selectedPet()?.name).toBe('Milo');

    store.update(12, {
      name: 'Milo II',
      species: 'Cat',
      breed: null,
      birth_date: null,
      weight_kg: 4.5,
    }).subscribe();
    http.expectOne('/api/pets/12').flush({
      id: 12,
      name: 'Milo II',
      species: 'Cat',
      breed: null,
      birth_date: null,
      weight_kg: 4.5,
    });

    expect(store.selectedPet()?.name).toBe('Milo II');

    store.delete(12).subscribe();
    http.expectOne('/api/pets/12').flush(null, { status: 204, statusText: 'No Content' });

    expect(store.pets()).toEqual([]);
    expect(store.selectedPet()).toBeUndefined();
  });
});
