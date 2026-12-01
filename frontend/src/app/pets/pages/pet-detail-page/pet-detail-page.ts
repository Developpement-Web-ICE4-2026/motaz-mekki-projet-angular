import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink, RouterOutlet } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';

@Component({
  selector: 'app-pet-detail-page',
  imports: [RouterLink, RouterOutlet],
  standalone: true,
  styleUrl: './pet-detail-page.scss',
  templateUrl: './pet-detail-page.html',
})
export class PetDetailPage {
  readonly petId = toSignal(
    inject(ActivatedRoute).paramMap.pipe(map((params) => params.get('id'))),
    { initialValue: null },
  );
}
