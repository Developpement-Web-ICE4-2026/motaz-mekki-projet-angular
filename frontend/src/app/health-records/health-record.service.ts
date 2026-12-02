import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HealthRecord, HealthRecordType } from '../shared/models/health-record.model';

export type HealthRecordDraft = {
  type: HealthRecordType;
  record_date: string;
  weight_kg: number | null;
  notes: string | null;
};

@Injectable({ providedIn: 'root' })
export class HealthRecordService {
  private readonly http = inject(HttpClient);

  list(petId: number): Observable<HealthRecord[]> {
    return this.http.get<HealthRecord[]>(`/api/pets/${petId}/health-records`);
  }

  get(petId: number, recordId: number): Observable<HealthRecord> {
    return this.http.get<HealthRecord>(`/api/pets/${petId}/health-records/${recordId}`);
  }

  create(petId: number, draft: HealthRecordDraft): Observable<HealthRecord> {
    return this.http.post<HealthRecord>(`/api/pets/${petId}/health-records`, draft);
  }

  update(petId: number, recordId: number, draft: HealthRecordDraft): Observable<HealthRecord> {
    return this.http.put<HealthRecord>(
      `/api/pets/${petId}/health-records/${recordId}`,
      draft,
    );
  }

  delete(petId: number, recordId: number): Observable<void> {
    return this.http.delete<void>(`/api/pets/${petId}/health-records/${recordId}`);
  }
}
