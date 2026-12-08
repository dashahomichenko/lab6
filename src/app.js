import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import * as yaml from 'js-yaml';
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

app.get('/:code', async (req, res) => {
  const link = await db.oneOrNone(
    `UPDATE links
     SET clicks = clicks + 1
     WHERE code = $1
     RETURNING original_url`,
    [req.params.code]
  );

  if (!link) {
    return res.status(404).json({
      error: 'NOT_FOUND',
      message: `Коротке посилання "${req.params.code}" не знайдено`,
    });
  }

  res.set('Cache-Control', 'no-store');
  return res.redirect(302, link.original_url);
});

app.use((req, res) => {
  return res.status(404).json({
    error: 'NOT_FOUND',
    message: 'Запитаний маршрут не знайдено',
  });
});

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      error: 'BAD_REQUEST',
      message: 'Некоректний синтаксис JSON у тілі запиту',
    });
  }

  console.error(err);
  return res.status(500).json({
    error: 'INTERNAL_SERVER_ERROR',
    message: 'Внутрішня помилка сервера',
  });
});

export default app;