import { Component, EventEmitter, Input, Output } from '@angular/core';
import { HealthRecord } from '../../models/health-record.model';

@Component({
  selector: 'app-health-record-card',
  standalone: true,
  styleUrl: './health-record-card.scss',
  templateUrl: './health-record-card.html',
})
export class HealthRecordCardComponent {
  @Input({ required: true }) record!: HealthRecord;
  @Output() editRequested = new EventEmitter<number>();
  @Output() viewRequested = new EventEmitter<number>();
  @Output() deleteRequested = new EventEmitter<number>();
}
