import cors from 'cors';
import helmet from 'helmet';
import { RequestHandler } from 'express';
import rateLimit from 'express-rate-limit';

const DEFAULT_ALLOWED_ORIGIN = 'http://localhost:5173';

function normalizeOrigin(value: string): string {
  const trimmed = value.trim().replace(/\/+$/, '');

  try {
    return new URL(trimmed).origin;
  } catch {
    return trimmed;
  }
}

const allowedOriginsRaw = process.env.ALLOWED_ORIGINS ?? process.env.ALLOWED_ORIGIN ?? DEFAULT_ALLOWED_ORIGIN;
const ALLOWED_ORIGINS = allowedOriginsRaw
  .split(',')
  .map((origin) => normalizeOrigin(origin))
  .filter(Boolean);

export function isOriginAllowed(origin?: string): boolean {
  if (!origin) {
    return process.env.NODE_ENV === 'development';
  }

  return ALLOWED_ORIGINS.includes(normalizeOrigin(origin));
}

export const helmetMiddleware = helmet({
  // API service: CSP is handled by the frontend app/server layer.
  contentSecurityPolicy: false,
  hsts: process.env.NODE_ENV === 'production',
  referrerPolicy: { policy: 'no-referrer' },
});

export const corsMiddleware = cors({
  origin: (origin, cb) => {
    if (isOriginAllowed(origin)) {
      cb(null, true);
    } else {
      cb(new Error('Not allowed by CORS'));
    }
  },
  methods: ['GET', 'OPTIONS'],
  allowedHeaders: ['Content-Type'],
});

export const apiLimiter: RequestHandler = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, slow down.' },
});