import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'petWeight',
  standalone: true,
})
export class PetWeightPipe implements PipeTransform {
  transform(weightKg: number | null | undefined): string {
    if (weightKg === null || weightKg === undefined) {
      return 'Weight not provided';
    }

    return `${weightKg.toLocaleString()} kg`;
  }
}
