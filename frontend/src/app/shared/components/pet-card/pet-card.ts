import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Pet } from '../../models/pet.model';

@Component({
  selector: 'app-pet-card',
  standalone: true,
  styleUrl: './pet-card.scss',
  templateUrl: './pet-card.html',
})
export class PetCardComponent {
  @Input({ required: true }) pet!: Pet;
  @Output() viewRequested = new EventEmitter<number>();
}
