import { Router } from 'express';
import { db } from '../db.js';
import { requireAuthUser } from '../auth.js';
import { asyncHandler, notFound } from '../errors.js';
import { requireId, validateHealthRecord } from '../validation.js';

export const healthRecordsRouter = Router({ mergeParams: true });

const petIdFrom = (value: unknown, userId: number) => {
  const petId = requireId(value, 'petId');
  if (!db.prepare('SELECT 1 FROM pets WHERE id = ? AND user_id = ?').get(petId, userId)) {
    notFound(`Pet ${petId} not found`);
  }
  return petId;
};

/**
 * @openapi
 * /pets/{petId}/health-records:
 *   get:
 *     summary: List health records for a pet
 *     security: [{ BearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/PetId'
 *     responses:
 *       200: { description: A list of health records }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
healthRecordsRouter.get('/', asyncHandler((req, res) => {
  const user = requireAuthUser(req.authUser);
  const petId = petIdFrom(req.params.petId, user.id);
  res.json(db.prepare(
    'SELECT * FROM health_records WHERE pet_id = ? ORDER BY record_date DESC, id DESC',
  ).all(petId));
}));

/**
 * @openapi
 * /pets/{petId}/health-records/{id}:
 *   get:
 *     summary: Get a health record
 *     security: [{ BearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/PetId'
 *       - $ref: '#/components/parameters/Id'
 *     responses:
 *       200: { description: The health record }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
healthRecordsRouter.get('/:id', asyncHandler((req, res) => {
  const user = requireAuthUser(req.authUser);
  const petId = petIdFrom(req.params.petId, user.id);
  const id = requireId(req.params.id);
  const record = db.prepare('SELECT * FROM health_records WHERE id = ? AND pet_id = ?').get(id, petId);
  if (!record) notFound(`Health record ${id} not found for pet ${petId}`);
  res.json(record);
}));

/**
 * @openapi
 * /pets/{petId}/health-records:
 *   post:
 *     summary: Create a health record
 *     security: [{ BearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/PetId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/HealthRecordInput' }
 *     responses:
 *       201: { description: Health record created }
 *       400: { $ref: '#/components/responses/ValidationError' }
 *       401: { description: A valid bearer token is required }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
healthRecordsRouter.post('/', asyncHandler((req, res) => {
  const user = requireAuthUser(req.authUser);
  const petId = petIdFrom(req.params.petId, user.id);
  const record = validateHealthRecord(req.body);
  const result = db.prepare(
    'INSERT INTO health_records (pet_id, type, record_date, weight_kg, notes) VALUES (?, ?, ?, ?, ?)',
  ).run(petId, record.type, record.record_date, record.weight_kg, record.notes);
  res.status(201).json(db.prepare('SELECT * FROM health_records WHERE id = ?').get(result.lastInsertRowid));
}));

/**
 * @openapi
 * /pets/{petId}/health-records/{id}:
 *   put:
 *     summary: Replace a health record
 *     security: [{ BearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/PetId'
 *       - $ref: '#/components/parameters/Id'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/HealthRecordInput' }
 *     responses:
 *       200: { description: Health record updated }
 *       400: { $ref: '#/components/responses/ValidationError' }
 *       401: { description: A valid bearer token is required }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
healthRecordsRouter.put('/:id', asyncHandler((req, res) => {
  const user = requireAuthUser(req.authUser);
  const petId = petIdFrom(req.params.petId, user.id);
  const id = requireId(req.params.id);
  const record = validateHealthRecord(req.body);
  const result = db.prepare(
    'UPDATE health_records SET type = ?, record_date = ?, weight_kg = ?, notes = ? WHERE id = ? AND pet_id = ?',
  ).run(record.type, record.record_date, record.weight_kg, record.notes, id, petId);
  if (!result.changes) notFound(`Health record ${id} not found for pet ${petId}`);
  res.json(db.prepare('SELECT * FROM health_records WHERE id = ?').get(id));
}));

/**
 * @openapi
 * /pets/{petId}/health-records/{id}:
 *   delete:
 *     summary: Delete a health record
 *     security: [{ BearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/PetId'
 *       - $ref: '#/components/parameters/Id'
 *     responses:
 *       204: { description: Health record deleted }
 *       401: { description: A valid bearer token is required }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
healthRecordsRouter.delete('/:id', asyncHandler((req, res) => {
  const user = requireAuthUser(req.authUser);
  const petId = petIdFrom(req.params.petId, user.id);
  const id = requireId(req.params.id);
  const result = db.prepare('DELETE FROM health_records WHERE id = ? AND pet_id = ?').run(id, petId);
  if (!result.changes) notFound(`Health record ${id} not found for pet ${petId}`);
  res.status(204).send();
}));
