import { Router } from 'express';
import { db } from '../db.js';
import { asyncHandler, notFound } from '../errors.js';
import { requireId, validatePet } from '../validation.js';
import { healthRecordsRouter } from './health-records.js';

export const petsRouter = Router();
petsRouter.use('/:petId/health-records', healthRecordsRouter);

/**
 * @openapi
 * /pets:
 *   get:
 *     summary: List pets
 *     responses:
 *       200:
 *         description: A list of pets
 */
petsRouter.get('/', asyncHandler((_req, res) => {
  res.json(db.prepare('SELECT * FROM pets ORDER BY id').all());
}));

/**
 * @openapi
 * /pets/{id}:
 *   get:
 *     summary: Get a pet
 *     parameters:
 *       - $ref: '#/components/parameters/Id'
 *     responses:
 *       200: { description: The pet }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
petsRouter.get('/:id', asyncHandler((req, res) => {
  const id = requireId(req.params.id);
  const pet = db.prepare('SELECT * FROM pets WHERE id = ?').get(id);
  if (!pet) notFound(`Pet ${id} not found`);
  res.json(pet);
}));

/**
 * @openapi
 * /pets:
 *   post:
 *     summary: Create a pet
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/PetInput' }
 *     responses:
 *       201: { description: Pet created }
 *       400: { $ref: '#/components/responses/ValidationError' }
 */
petsRouter.post('/', asyncHandler((req, res) => {
  const pet = validatePet(req.body);
  const result = db.prepare(
    'INSERT INTO pets (name, species, breed, birth_date, weight_kg) VALUES (?, ?, ?, ?, ?)',
  ).run(pet.name, pet.species, pet.breed, pet.birth_date, pet.weight_kg);
  res.status(201).json(db.prepare('SELECT * FROM pets WHERE id = ?').get(result.lastInsertRowid));
}));

/**
 * @openapi
 * /pets/{id}:
 *   put:
 *     summary: Replace a pet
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
 *       404: { $ref: '#/components/responses/NotFound' }
 */
petsRouter.put('/:id', asyncHandler((req, res) => {
  const id = requireId(req.params.id);
  const pet = validatePet(req.body);
  const result = db.prepare(
    'UPDATE pets SET name = ?, species = ?, breed = ?, birth_date = ?, weight_kg = ? WHERE id = ?',
  ).run(pet.name, pet.species, pet.breed, pet.birth_date, pet.weight_kg, id);
  if (!result.changes) notFound(`Pet ${id} not found`);
  res.json(db.prepare('SELECT * FROM pets WHERE id = ?').get(id));
}));

/**
 * @openapi
 * /pets/{id}:
 *   delete:
 *     summary: Delete a pet and its health records
 *     parameters:
 *       - $ref: '#/components/parameters/Id'
 *     responses:
 *       204: { description: Pet deleted }
 *       404: { $ref: '#/components/responses/NotFound' }
 */
petsRouter.delete('/:id', asyncHandler((req, res) => {
  const id = requireId(req.params.id);
  const result = db.prepare('DELETE FROM pets WHERE id = ?').run(id);
  if (!result.changes) notFound(`Pet ${id} not found`);
  res.status(204).send();
}));
