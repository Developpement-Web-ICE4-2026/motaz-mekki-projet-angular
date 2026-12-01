import { Router } from 'express';
import { db } from '../db.js';
import { requireAuthUser } from '../auth.js';
import { asyncHandler, notFound } from '../errors.js';
import { requireId, validateCareReminder } from '../validation.js';

export const careRemindersRouter = Router({ mergeParams: true });

const petIdFrom = (value: unknown, userId: number) => {
  const petId = requireId(value, 'petId');
  if (!db.prepare('SELECT 1 FROM pets WHERE id = ? AND user_id = ?').get(petId, userId)) {
    notFound(`Pet ${petId} not found`);
  }
  return petId;
};

/**
 * @openapi
 * /pets/{petId}/care-reminders:
 *   get:
 *     summary: List care reminders for a pet
 *     security: [{ BearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/PetId'
 *     responses:
 *       200: { description: The pet's care reminders, ordered by due date }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
careRemindersRouter.get('/', asyncHandler((req, res) => {
  const user = requireAuthUser(req.authUser);
  const petId = petIdFrom(req.params.petId, user.id);
  res.json(db.prepare(
    'SELECT * FROM care_reminders WHERE pet_id = ? ORDER BY due_date ASC, id ASC',
  ).all(petId));
}));

/**
 * @openapi
 * /pets/{petId}/care-reminders:
 *   post:
 *     summary: Create a care reminder
 *     security: [{ BearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/PetId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/CareReminderInput' }
 *     responses:
 *       201: { description: Care reminder created }
 *       400: { $ref: '#/components/responses/ValidationError' }
 *       401: { description: A valid bearer token is required }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
careRemindersRouter.post('/', asyncHandler((req, res) => {
  const user = requireAuthUser(req.authUser);
  const petId = petIdFrom(req.params.petId, user.id);
  const reminder = validateCareReminder(req.body);
  const result = db.prepare(
    'INSERT INTO care_reminders (pet_id, type, due_date, notes) VALUES (?, ?, ?, ?)',
  ).run(petId, reminder.type, reminder.due_date, reminder.notes);
  res.status(201).json(db.prepare('SELECT * FROM care_reminders WHERE id = ?').get(result.lastInsertRowid));
}));

/**
 * @openapi
 * /pets/{petId}/care-reminders/{id}:
 *   delete:
 *     summary: Delete a care reminder
 *     security: [{ BearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/PetId'
 *       - $ref: '#/components/parameters/Id'
 *     responses:
 *       204: { description: Care reminder deleted }
 *       401: { description: A valid bearer token is required }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
careRemindersRouter.delete('/:id', asyncHandler((req, res) => {
  const user = requireAuthUser(req.authUser);
  const petId = petIdFrom(req.params.petId, user.id);
  const id = requireId(req.params.id);
  const result = db.prepare('DELETE FROM care_reminders WHERE id = ? AND pet_id = ?').run(id, petId);
  if (!result.changes) notFound(`Care reminder ${id} not found for pet ${petId}`);
  res.status(204).send();
}));
