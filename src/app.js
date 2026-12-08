import express from 'express';
import db from './db.js';

const app = express();

app.use(express.json());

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

export default app;
