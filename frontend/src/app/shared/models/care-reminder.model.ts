export type CareReminderType = 'checkup' | 'vaccine';

export interface CareReminder {
  id: number;
  pet_id: number;
  type: CareReminderType;
  due_date: string;
  notes: string | null;
}
