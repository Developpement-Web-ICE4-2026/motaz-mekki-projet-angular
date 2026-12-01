import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth, requireAuthUser } from '../auth.js';
import { asyncHandler, notFound } from '../errors.js';
import { requireId, validatePet } from '../validation.js';
import { healthRecordsRouter } from './health-records.js';
import { careRemindersRouter } from './care-reminders.js';

export const petsRouter = Router();
petsRouter.use(requireAuth);
petsRouter.use('/:petId/health-records', healthRecordsRouter);
petsRouter.use('/:petId/care-reminders', careRemindersRouter);

/**
 * @openapi
 * /pets:
 *   get:
 *     summary: List pets
 *     security: [{ BearerAuth: [] }]
 *     responses:
 *       200:
 *         description: The signed-in user's pets
 */
petsRouter.get('/', asyncHandler((req, res) => {
  const user = requireAuthUser(req.authUser);
  res.json(db.prepare('SELECT * FROM pets WHERE user_id = ? ORDER BY id').all(user.id));
}));

/**
 * @openapi
 * /pets/{id}:
 *   get:
 *     summary: Get a pet
 *     security: [{ BearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/Id'
 *     responses:
 *       200: { description: The pet }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
petsRouter.get('/:id', asyncHandler((req, res) => {
  const user = requireAuthUser(req.authUser);
  const id = requireId(req.params.id);
  const pet = db.prepare('SELECT * FROM pets WHERE id = ? AND user_id = ?').get(id, user.id);
  if (!pet) notFound(`Pet ${id} not found`);
  res.json(pet);
}));

/**
 * @openapi
 * /pets:
 *   post:
 *     summary: Create a pet
 *     security: [{ BearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/PetInput' }
 *     responses:
 *       201: { description: Pet created }
 *       400: { $ref: '#/components/responses/ValidationError' }
 *       401: { description: A valid bearer token is required }
 */
petsRouter.post('/', asyncHandler((req, res) => {
  const user = requireAuthUser(req.authUser);
  const pet = validatePet(req.body);
  const result = db.prepare(
    'INSERT INTO pets (user_id, name, species, breed, birth_date, weight_kg) VALUES (?, ?, ?, ?, ?, ?)',
  ).run(user.id, pet.name, pet.species, pet.breed, pet.birth_date, pet.weight_kg);
  res.status(201).json(db.prepare('SELECT * FROM pets WHERE id = ? AND user_id = ?')
    .get(result.lastInsertRowid, user.id));
}));

/**
 * @openapi
 * /pets/{id}:
 *   put:
 *     summary: Replace a pet
 *     security: [{ BearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/Id'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/PetInput' }
 *     responses:
 *       200: { description: Pet updated }
 *       400: { $ref: '#/components/responses/ValidationError' }
 *       401: { description: A valid bearer token is required }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
petsRouter.put('/:id', asyncHandler((req, res) => {
  const user = requireAuthUser(req.authUser);
  const id = requireId(req.params.id);
  const pet = validatePet(req.body);
  const result = db.prepare(
    'UPDATE pets SET name = ?, species = ?, breed = ?, birth_date = ?, weight_kg = ? WHERE id = ? AND user_id = ?',
  ).run(pet.name, pet.species, pet.breed, pet.birth_date, pet.weight_kg, id, user.id);
  if (!result.changes) notFound(`Pet ${id} not found`);
  res.json(db.prepare('SELECT * FROM pets WHERE id = ? AND user_id = ?').get(id, user.id));
}));

/**
 * @openapi
 * /pets/{id}:
 *   delete:
 *     summary: Delete a pet and its health records
 *     security: [{ BearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/Id'
 *     responses:
 *       204: { description: Pet deleted }
 *       401: { description: A valid bearer token is required }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
petsRouter.delete('/:id', asyncHandler((req, res) => {
  const user = requireAuthUser(req.authUser);
  const id = requireId(req.params.id);
  const result = db.prepare('DELETE FROM pets WHERE id = ? AND user_id = ?').run(id, user.id);
  if (!result.changes) notFound(`Pet ${id} not found`);
  res.status(204).send();
}));
