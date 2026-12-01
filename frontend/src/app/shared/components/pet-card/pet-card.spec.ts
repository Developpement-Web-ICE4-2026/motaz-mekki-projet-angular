import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Pet } from '../../models/pet.model';
import { PetCardComponent } from './pet-card';

@Component({
  imports: [PetCardComponent],
  template: '<app-pet-card [pet]="pet" (viewRequested)="selectedPetId = $event" />',
})
class PetCardHost {
  pet: Pet = {
    id: 7,
    name: 'Milo',
    species: 'Dog',
    breed: 'Retriever',
    birth_date: null,
    weight_kg: null,
  };
  selectedPetId: number | null = null;
}

describe('PetCardComponent', () => {
  it('renders its pet and sends the selected id to its parent', async () => {
    await TestBed.configureTestingModule({ imports: [PetCardHost] }).compileComponents();
    const fixture = TestBed.createComponent(PetCardHost);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Milo');
    (fixture.nativeElement.querySelector('button') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(fixture.componentInstance.selectedPetId).toBe(7);
  });
});
