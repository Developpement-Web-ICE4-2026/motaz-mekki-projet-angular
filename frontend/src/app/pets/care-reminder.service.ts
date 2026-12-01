import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CareReminder, CareReminderType } from '../shared/models/care-reminder.model';

export type CareReminderDraft = {
  type: CareReminderType;
  due_date: string;
  notes: string | null;
};

@Injectable({ providedIn: 'root' })
export class CareReminderService {
  private readonly http = inject(HttpClient);

  list(petId: number): Observable<CareReminder[]> {
    return this.http.get<CareReminder[]>(`/api/pets/${petId}/care-reminders`);
  }

  create(petId: number, draft: CareReminderDraft): Observable<CareReminder> {
    return this.http.post<CareReminder>(`/api/pets/${petId}/care-reminders`, draft);
  }

  delete(petId: number, reminderId: number): Observable<void> {
    return this.http.delete<void>(`/api/pets/${petId}/care-reminders/${reminderId}`);
  }
}
