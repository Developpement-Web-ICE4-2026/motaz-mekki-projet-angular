import { Signal, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';

export function parentPetId(): Signal<number | null> {
  const parentRoute = inject(ActivatedRoute).parent;
  if (!parentRoute) {
    throw new Error('Health record routes must be nested under a pet route');
  }

  return toSignal(
    parentRoute.paramMap.pipe(map((params) => parseId(params.get('id')))),
    { initialValue: null },
  );
}

export function parseId(value: string | null): number | null {
  if (value === null) {
    return null;
  }

  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}
