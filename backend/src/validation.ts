import { HttpError } from './errors.js';

export const requireId = (value: unknown, field = 'id'): number => {
  if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value)) {
    throw new HttpError(400, 'VALIDATION_ERROR', `${field} must be a positive integer`);
  }
  return Number(value);
};

const isDate = (value: unknown): value is string => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
};

const bodyObject = (body: unknown): Record<string, unknown> => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Request body must be an object');
  }
  return body as Record<string, unknown>;
};

export const validatePet = (body: unknown) => {
  const value = bodyObject(body);
  for (const field of ['name', 'species']) {
    if (typeof value[field] !== 'string' || !value[field].trim()) {
      throw new HttpError(400, 'VALIDATION_ERROR', `${field} is required`);
    }
  }
  if (value.breed !== undefined && value.breed !== null && typeof value.breed !== 'string') {
    throw new HttpError(400, 'VALIDATION_ERROR', 'breed must be a string');
  }
  if (value.birth_date !== undefined && value.birth_date !== null && !isDate(value.birth_date)) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'birth_date must be a valid YYYY-MM-DD date');
  }
  if (
    value.weight_kg !== undefined &&
    value.weight_kg !== null &&
    (typeof value.weight_kg !== 'number' || !Number.isFinite(value.weight_kg) || value.weight_kg <= 0)
  ) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'weight_kg must be a positive number');
  }
  return {
    name: (value.name as string).trim(),
    species: (value.species as string).trim(),
    breed: value.breed === null ? null : (value.breed as string | undefined)?.trim() ?? null,
    birth_date: (value.birth_date as string | undefined) ?? null,
    weight_kg: (value.weight_kg as number | undefined) ?? null,
  };
};

export const validateHealthRecord = (body: unknown) => {
  const value = bodyObject(body);
  if (!['checkup', 'vaccine', 'weight', 'note'].includes(value.type as string)) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'type must be checkup, vaccine, weight or note');
  }
  if (
    value.type === 'weight' &&
    (typeof value.weight_kg !== 'number' || !Number.isFinite(value.weight_kg) || value.weight_kg <= 0)
  ) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'weight_kg must be a positive number for weight records');
  }
  if (
    value.weight_kg !== undefined &&
    value.weight_kg !== null &&
    (typeof value.weight_kg !== 'number' || !Number.isFinite(value.weight_kg) || value.weight_kg <= 0)
  ) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'weight_kg must be a positive number');
  }
  if (!isDate(value.record_date)) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'record_date must be a valid YYYY-MM-DD date');
  }
  if (value.notes !== undefined && value.notes !== null && typeof value.notes !== 'string') {
    throw new HttpError(400, 'VALIDATION_ERROR', 'notes must be a string');
  }
  return {
    type: value.type as 'checkup' | 'vaccine' | 'weight' | 'note',
    record_date: value.record_date,
    weight_kg: value.type === 'weight' ? value.weight_kg as number : null,
    notes: value.notes === null ? null : (value.notes as string | undefined)?.trim() ?? null,
  };
};

export const validateCareReminder = (body: unknown) => {
  const value = bodyObject(body);
  if (!['checkup', 'vaccine'].includes(value.type as string)) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'type must be checkup or vaccine');
  }
  if (!isDate(value.due_date)) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'due_date must be a valid YYYY-MM-DD date');
  }
  if (value.notes !== undefined && value.notes !== null && typeof value.notes !== 'string') {
    throw new HttpError(400, 'VALIDATION_ERROR', 'notes must be a string');
  }
  return {
    type: value.type as 'checkup' | 'vaccine',
    due_date: value.due_date,
    notes: value.notes === null ? null : (value.notes as string | undefined)?.trim() ?? null,
  };
};
