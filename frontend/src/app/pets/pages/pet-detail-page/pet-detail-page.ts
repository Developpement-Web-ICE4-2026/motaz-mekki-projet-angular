import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink, RouterOutlet } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { PetStore } from '../../pet-store';
import { PetWeightPipe } from '../../../shared/pipes/pet-weight.pipe';

@Component({
  selector: 'app-pet-detail-page',
  imports: [RouterLink, RouterOutlet, PetWeightPipe],
  standalone: true,
  styleUrl: './pet-detail-page.scss',
  templateUrl: './pet-detail-page.html',
})
export class PetDetailPage {
  private readonly store = inject(PetStore);
  readonly petId = toSignal(
    inject(ActivatedRoute).paramMap.pipe(map((params) => params.get('id'))),
    { initialValue: null },
  );

  constructor() {
    inject(ActivatedRoute).paramMap.subscribe((params) => {
      const id = Number(params.get('id'));
      if (Number.isInteger(id) && id > 0) {
        this.store.loadOne(id);
      }
    });
  }

  pet(id: string) {
    const numericId = Number(id);
    return Number.isInteger(numericId) ? this.store.find(numericId) : undefined;
  }
}
