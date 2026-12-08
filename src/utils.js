import crypto from 'node:crypto';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const ALIAS_REGEX = /^[A-Za-z0-9_-]{4,32}$/;
const RESERVED_CODES = new Set(['api', 'docs', 'health', 'swagger']);

export function generateShortCode(length = 6) {
  const bytes = crypto.randomBytes(length);
  let result = '';
  for (let i = 0; i < length; i += 1) {
    result += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return result;
}

export function isValidHttpUrl(value) {
  if (typeof value !== 'string' || value.trim() === '') {
    return false;
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isValidAlias(alias) {
  if (typeof alias !== 'string') {
    return false;
  }
  if (!ALIAS_REGEX.test(alias)) {
    return false;
  }
  return !RESERVED_CODES.has(alias.toLowerCase());
}

export function formatLink(row) {
  const baseUrl = (
    process.env.BASE_URL || `http://localhost:${process.env.PORT || 3000}`
  ).replace(/\/+$/, '');

  return {
    code: row.code,
    originalUrl: row.original_url,
    shortUrl: `${baseUrl}/${row.code}`,
    clicks: row.clicks,
    createdAt: row.created_at,
  };
}