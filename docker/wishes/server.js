/**
 * server.js — API HTTP + SQLite pour les vœux de 2046.
 *
 * Endpoints :
 *   GET  /api/wishes/healthz  → 'ok'
 *   POST /api/wishes          { message } → upsert + incrémente occurrence
 *   GET  /api/wishes/top      ?limit=50   → [{ message, occurrence }]
 *
 * SQLite stocké dans $SQLITE_PATH (default /data/wishes.sqlite).
 * Volume monté par docker-compose pour la persistance.
 */

import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import { URL } from 'node:url';
import Database from 'better-sqlite3';

const PORT = Number(process.env.PORT || 4000);
const HOST = process.env.HOST || '0.0.0.0';
const DB_PATH = process.env.SQLITE_PATH || '/data/wishes.sqlite';
const MAX_BODY = 8 * 1024;        // 8 KiB max — un vœu reste court
const MAX_MESSAGE = 240;          // caractères max par vœu
const MAX_TOP = 200;              // plafond du GET /top

// Assure l'existence du dossier parent du fichier SQLite
try {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
} catch { /* dossier existe déjà */ }

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('synchronous = NORMAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS wishes (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    message    TEXT NOT NULL UNIQUE,
    occurrence INTEGER NOT NULL DEFAULT 1,
    first_seen INTEGER NOT NULL,
    last_seen  INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_wishes_occurrence ON wishes(occurrence DESC);
`);

const stmtUpsert = db.prepare(`
  INSERT INTO wishes (message, occurrence, first_seen, last_seen)
  VALUES (@message, 1, @now, @now)
  ON CONFLICT(message) DO UPDATE SET
    occurrence = occurrence + 1,
    last_seen  = excluded.last_seen
  RETURNING message, occurrence
`);

const stmtTop = db.prepare(`
  SELECT message, occurrence
  FROM wishes
  ORDER BY occurrence DESC, last_seen DESC
  LIMIT ?
`);

function normalize(input) {
  return String(input)
    .replace(/\s+/g, ' ')
    .trim();
}

function json(res, body, status = 200) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  // CORS permissif (le proxy expose cette API sur le même host via Traefik,
  // mais garder l'option ouverte évite de casser un dev-serveur Vite).
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.end(JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on('data', (c) => {
      total += c.length;
      if (total > MAX_BODY) {
        reject(new Error('BODY_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function parseLimit(url, max, fallback) {
  const raw = url.searchParams.get('limit');
  if (!raw) return fallback;
  const n = Number.parseInt(raw, 10);
  if (!Number.isFinite(n) || n <= 0) return fallback;
  return Math.min(n, max);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const { pathname } = url;

  if (req.method === 'OPTIONS') { json(res, { ok: true }); return; }

  if (req.method === 'GET' && pathname === '/api/wishes/healthz') {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('ok');
    return;
  }

  if (req.method === 'GET' && pathname === '/api/wishes/top') {
    const limit = parseLimit(url, MAX_TOP, 50);
    const rows = stmtTop.all(limit);
    json(res, { items: rows });
    return;
  }

  if (req.method === 'POST' && pathname === '/api/wishes') {
    let raw;
    try { raw = await readBody(req); }
    catch (e) {
      json(res, { error: e.message === 'BODY_TOO_LARGE' ? 'body too large' : 'read failed' }, 413);
      return;
    }
    let body;
    try { body = raw ? JSON.parse(raw) : {}; }
    catch { json(res, { error: 'invalid json' }, 400); return; }

    const message = normalize(body.message || '');
    if (!message) { json(res, { error: 'message required' }, 400); return; }
    if (message.length > MAX_MESSAGE) {
      json(res, { error: `message too long (${MAX_MESSAGE} max)` }, 400);
      return;
    }

    const now = Date.now();
    const row = stmtUpsert.get({ message, now });
    json(res, { ok: true, message: row.message, occurrence: row.occurrence }, 201);
    return;
  }

  res.statusCode = 404;
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end('Not Found');
});

server.listen(PORT, HOST, () => {
  // eslint-disable-next-line no-console
  console.log(`[wishes] listening on ${HOST}:${PORT}, db=${DB_PATH}`);
});

// Fermeture propre
for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, () => {
    // eslint-disable-next-line no-console
    console.log(`[wishes] received ${sig}, closing`);
    try { db.close(); } catch { /* noop */ }
    server.close(() => process.exit(0));
  });
}
