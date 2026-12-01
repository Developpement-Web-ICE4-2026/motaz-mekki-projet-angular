import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Pet } from '../shared/models/pet.model';

export type PetDraft = Omit<Pet, 'id'>;

@Injectable({ providedIn: 'root' })
export class PetService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/pets';

  list(): Observable<Pet[]> {
    return this.http.get<Pet[]>(this.baseUrl);
  }

  get(id: number): Observable<Pet> {
    return this.http.get<Pet>(`${this.baseUrl}/${id}`);
  }

  create(draft: PetDraft): Observable<Pet> {
    return this.http.post<Pet>(this.baseUrl, draft);
  }

  update(id: number, draft: PetDraft): Observable<Pet> {
    return this.http.put<Pet>(`${this.baseUrl}/${id}`, draft);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
