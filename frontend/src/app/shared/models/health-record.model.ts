export type HealthRecordType = 'checkup' | 'vaccine' | 'weight' | 'note';

export interface HealthRecord {
  id: number;
  pet_id: number;
  type: HealthRecordType;
  record_date: string;
  weight_kg: number | null;
  notes: string | null;
}
