import express from 'express';
import cors from 'cors';
import path from 'node:path';
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import './db.js';
import { errorHandler, HttpError } from './errors.js';
import { logger, requestLogger } from './logger.js';
import { migrateLegacyAccount } from './auth.js';
import { authRouter } from './routes/auth.js';
import { petsRouter } from './routes/pets.js';

const app = express();
const port = Number(process.env.PORT ?? 5000);

app.use(cors({ origin: process.env.CORS_ORIGIN ?? 'http://localhost:4200' }));
app.use(requestLogger);
app.use(express.json());

const spec = swaggerJsdoc({
  definition: {
    openapi: '3.0.3',
    info: { title: 'ForePets API', version: '1.0.0', description: 'Track your pets\' well-being' },
    servers: [{ url: '/api' }],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      parameters: {
        Id: {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', minimum: 1 },
          description: 'Resource identifier',
        },
        PetId: {
          name: 'petId',
          in: 'path',
          required: true,
          schema: { type: 'integer', minimum: 1 },
          description: 'Pet identifier',
        },
      },
      schemas: {
        PetInput: {
          type: 'object',
          required: ['name', 'species'],
          properties: {
            name: { type: 'string', minLength: 1, example: 'Milo' },
            species: { type: 'string', minLength: 1, example: 'Dog' },
            breed: { type: 'string', nullable: true, example: 'Golden Retriever' },
            birth_date: { type: 'string', format: 'date', nullable: true, example: '2022-04-10' },
            weight_kg: { type: 'number', exclusiveMinimum: 0, nullable: true, example: 28.5 },
          },
        },
        HealthRecordInput: {
          type: 'object',
          required: ['type', 'record_date'],
          properties: {
            type: { type: 'string', enum: ['checkup', 'vaccine', 'weight', 'note'] },
            record_date: { type: 'string', format: 'date', example: '2026-12-01' },
            weight_kg: { type: 'number', exclusiveMinimum: 0, nullable: true, example: 28.5 },
            notes: { type: 'string', nullable: true, example: 'Annual examination' },
          },
          description: 'weight_kg is required and must be positive when type is weight.',
        },
        CareReminderInput: {
          type: 'object',
          required: ['type', 'due_date'],
          properties: {
            type: { type: 'string', enum: ['checkup', 'vaccine'] },
            due_date: { type: 'string', format: 'date', example: '2027-01-15' },
            notes: { type: 'string', nullable: true, example: 'Annual booster' },
          },
        },
        Error: {
          type: 'object',
          required: ['error'],
          properties: {
            error: {
              type: 'object',
              required: ['code', 'message'],
              properties: {
                code: { type: 'string', example: 'VALIDATION_ERROR' },
                message: { type: 'string', example: 'name is required' },
              },
            },
          },
        },
      },
      responses: {
        ValidationError: {
          description: 'Invalid request data',
          content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
        },
        NotFound: {
          description: 'Resource not found',
          content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
        },
      },
    },
  },
  // JSDoc @openapi comments in route files (dev: src, Docker: dist)
  apis: [
    path.join(process.cwd(), 'src/routes/*.ts'),
    path.join(process.cwd(), 'dist/routes/*.js'),
  ],
});
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(spec));
app.use('/swagger', swaggerUi.serve, swaggerUi.setup(spec));

/**
 * @openapi
 * /health:
 *   get:
 *     summary: Health check
 *     responses:
 *       200:
 *         description: API is up
 */
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRouter);
app.use('/api/pets', petsRouter);
app.use('/api', (_req, _res, next) => {
  next(new HttpError(404, 'NOT_FOUND', 'API route not found'));
});
app.use(errorHandler);

await migrateLegacyAccount();
app.listen(port, () => logger.info('server.started', { port, docsPath: '/swagger' }));
