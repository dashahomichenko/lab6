import { Router } from 'express';
import db from '../db.js';
import {
  formatLink,
  generateShortCode,
  isValidAlias,
  isValidHttpUrl,
} from '../utils.js';

const router = Router();
const MAX_GENERATION_ATTEMPTS = 5;

router.post('/', async (req, res) => {
  if (!req.body || typeof req.body !== 'object') {
    return res.status(400).json({
      error: 'BAD_REQUEST',
      message: 'Очікується JSON у тілі запиту із заголовком Content-Type: application/json',
    });
  }

  const { originalUrl, alias } = req.body;

  if (!isValidHttpUrl(originalUrl)) {
    return res.status(400).json({
      error: 'BAD_REQUEST',
      message: 'Поле originalUrl має бути коректною адресою з протоколом http:// або https://',
    });
  }

  if (alias !== undefined) {
    if (!isValidAlias(alias)) {
      return res.status(400).json({
        error: 'BAD_REQUEST',
        message: 'Поле alias має містити 4–32 символи (латиниця, цифри, _ або -) і не бути зарезервованим словом',
      });
    }

    try {
      const created = await db.one(
        `INSERT INTO links (code, original_url)
         VALUES ($1, $2)
         RETURNING code, original_url, clicks, created_at`,
        [alias, originalUrl]
      );

      return res
        .status(201)
        .location(`/api/links/${created.code}`)
        .json(formatLink(created));
    } catch (err) {
      if (err.code === '23505') {
        return res.status(409).json({
          error: 'CONFLICT',
          message: `Короткий код "${alias}" уже використовується`,
        });
      }
      throw err;
    }
  }

  for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt += 1) {
    const generatedCode = generateShortCode(6);
    try {
      const created = await db.one(
        `INSERT INTO links (code, original_url)
         VALUES ($1, $2)
         RETURNING code, original_url, clicks, created_at`,
        [generatedCode, originalUrl]
      );

      return res
        .status(201)
        .location(`/api/links/${created.code}`)
        .json(formatLink(created));
    } catch (err) {
      if (err.code === '23505') {
        continue;
      }
      throw err;
    }
  }

  throw new Error('Не вдалося згенерувати унікальний короткий код');
});

router.get('/', async (req, res) => {
  const rows = await db.any(
    `SELECT code, original_url, clicks, created_at
     FROM links
     ORDER BY created_at DESC`
  );

  return res.status(200).json(rows.map(formatLink));
});

router.get('/:code', async (req, res) => {
  const row = await db.oneOrNone(
    `SELECT code, original_url, clicks, created_at
     FROM links
     WHERE code = $1`,
    [req.params.code]
  );

  if (!row) {
    return res.status(404).json({
      error: 'NOT_FOUND',
      message: `Коротке посилання "${req.params.code}" не знайдено`,
    });
  }

  return res.status(200).json(formatLink(row));
});

router.patch('/:code', async (req, res) => {
  if (!req.body || typeof req.body !== 'object') {
    return res.status(400).json({
      error: 'BAD_REQUEST',
      message: 'Очікується JSON у тілі запиту із заголовком Content-Type: application/json',
    });
  }

  const { originalUrl } = req.body;

  if (!isValidHttpUrl(originalUrl)) {
    return res.status(400).json({
      error: 'BAD_REQUEST',
      message: 'Поле originalUrl має бути коректною адресою з протоколом http:// або https://',
    });
  }

  const updated = await db.oneOrNone(
    `UPDATE links
     SET original_url = $1
     WHERE code = $2
     RETURNING code, original_url, clicks, created_at`,
    [originalUrl, req.params.code]
  );

  if (!updated) {
    return res.status(404).json({
      error: 'NOT_FOUND',
      message: `Коротке посилання "${req.params.code}" не знайдено`,
    });
  }

  return res.status(200).json(formatLink(updated));
});

router.delete('/:code', async (req, res) => {
  const deleted = await db.oneOrNone(
    `DELETE FROM links
     WHERE code = $1
     RETURNING code`,
    [req.params.code]
  );

  if (!deleted) {
    return res.status(404).json({
      error: 'NOT_FOUND',
      message: `Коротке посилання "${req.params.code}" не знайдено`,
    });
  }

  return res.status(204).send();
});

export default router;