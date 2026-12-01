import express from 'express';
import cors from 'cors';
import path from 'node:path';
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import './db.js';
import { errorHandler, HttpError } from './errors.js';
import { petsRouter } from './routes/pets.js';

const app = express();
const port = Number(process.env.PORT ?? 5000);

app.use(cors({ origin: process.env.CORS_ORIGIN ?? 'http://localhost:4200' }));
app.use(express.json());

const spec = swaggerJsdoc({
  definition: {
    openapi: '3.0.3',
    info: { title: 'ForePets API', version: '1.0.0', description: 'Track your pets\' well-being' },
    servers: [{ url: '/api' }],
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
app.use('/api/pets', petsRouter);
app.use('/api', (_req, _res, next) => {
  next(new HttpError(404, 'NOT_FOUND', 'API route not found'));
});
app.use(errorHandler);

app.listen(port, () => console.log(`API on :${port} — docs at /swagger`));
