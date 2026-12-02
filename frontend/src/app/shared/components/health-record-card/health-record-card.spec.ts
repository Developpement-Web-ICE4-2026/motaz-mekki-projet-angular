import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { HealthRecord } from '../../models/health-record.model';
import { HealthRecordCardComponent } from './health-record-card';

@Component({
  imports: [HealthRecordCardComponent],
  template: '<app-health-record-card [record]="record" (editRequested)="editedRecordId = $event" />',
})
class HealthRecordCardHost {
  record: HealthRecord = {
    id: 12,
    pet_id: 7,
    type: 'checkup',
    record_date: '2026-12-01',
    weight_kg: null,
    notes: 'Annual examination',
  };
  editedRecordId: number | null = null;
}

describe('HealthRecordCardComponent', () => {
  it('renders its record and sends the edited id to its parent', async () => {
    await TestBed.configureTestingModule({ imports: [HealthRecordCardHost] }).compileComponents();
    const fixture = TestBed.createComponent(HealthRecordCardHost);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Annual examination');
    (fixture.nativeElement.querySelector('.record-actions button') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(fixture.componentInstance.editedRecordId).toBe(12);
  });
});
