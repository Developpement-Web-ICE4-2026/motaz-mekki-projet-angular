import { PetWeightPipe } from './pet-weight.pipe';

describe('PetWeightPipe', () => {
  const pipe = new PetWeightPipe();

  it('formats a weight in kilograms', () => {
    expect(pipe.transform(12.5)).toContain('12');
    expect(pipe.transform(12.5)).toContain('kg');
  });

  it('returns a clear fallback for a missing weight', () => {
    expect(pipe.transform(null)).toBe('Weight not provided');
  });
});
