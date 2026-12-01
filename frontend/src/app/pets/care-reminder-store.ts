import { inject, Injectable, signal } from '@angular/core';
import { tap } from 'rxjs';
import { CareReminder } from '../shared/models/care-reminder.model';
import { CareReminderDraft, CareReminderService } from './care-reminder.service';

@Injectable({ providedIn: 'root' })
export class CareReminderStore {
  private readonly reminderList = signal<CareReminder[]>([]);
  readonly reminders = this.reminderList.asReadonly();
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  private readonly service = inject(CareReminderService);

  loadForPet(petId: number): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.service.list(petId).subscribe({
      next: (reminders) => this.reminderList.update((current) => [
        ...current.filter((reminder) => reminder.pet_id !== petId),
        ...reminders,
      ]),
      error: () => {
        this.errorMessage.set('Unable to load care reminders. Please try again.');
        this.loading.set(false);
      },
      complete: () => this.loading.set(false),
    });
  }

  forPet(petId: number): CareReminder[] {
    return this.reminders().filter((reminder) => reminder.pet_id === petId);
  }

  create(petId: number, draft: CareReminderDraft) {
    return this.service.create(petId, draft).pipe(
      tap((reminder) => this.reminderList.update((reminders) =>
        [...reminders, reminder].sort((a, b) => a.due_date.localeCompare(b.due_date)),
      )),
    );
  }

  delete(petId: number, reminderId: number) {
    return this.service.delete(petId, reminderId).pipe(
      tap(() => this.reminderList.update((reminders) => reminders.filter(
        (reminder) => reminder.pet_id !== petId || reminder.id !== reminderId,
      ))),
    );
  }
}
