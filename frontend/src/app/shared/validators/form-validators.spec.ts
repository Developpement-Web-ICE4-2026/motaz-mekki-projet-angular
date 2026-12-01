import { FormControl } from '@angular/forms';
import { notFutureDateValidator } from './form-validators';

const localDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

describe('notFutureDateValidator', () => {
  it('rejects invalid calendar dates', () => {
    const control = new FormControl('2026-02-30', notFutureDateValidator);

    expect(control.hasError('invalidDate')).toBe(true);
  });

  it('rejects dates after today', () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const control = new FormControl(localDate(tomorrow), notFutureDateValidator);

    expect(control.hasError('futureDate')).toBe(true);
  });
});
