import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import yaml from 'js-yaml';
import swaggerUi from 'swagger-ui-express';
import db from './db.js';
import linksRouter from './routes/links.js';

const app = express();

app.use(express.json());

const openapiPath = path.resolve('openapi.yaml');
const openapiDocument = yaml.load(fs.readFileSync(openapiPath, 'utf8'));

app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapiDocument));

app.get('/api/health', async (req, res) => {
  try {
    await db.one('SELECT 1 AS ok');
    return res.status(200).json({
      status: 'ok',
      database: 'connected',
    });
  } catch (err) {
    return res.status(503).json({
      error: 'SERVICE_UNAVAILABLE',
      message: 'Немає з’єднання з базою даних',
    });
  }
});

app.use('/api/links', linksRouter);

export default app;