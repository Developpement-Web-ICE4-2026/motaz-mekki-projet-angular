import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Pet } from '../../models/pet.model';
import { PetWeightPipe } from '../../pipes/pet-weight.pipe';

@Component({
  selector: 'app-pet-card',
  standalone: true,
  imports: [PetWeightPipe],
  styleUrl: './pet-card.scss',
  templateUrl: './pet-card.html',
})
export class PetCardComponent {
  @Input({ required: true }) pet!: Pet;
  @Output() viewRequested = new EventEmitter<number>();
}
