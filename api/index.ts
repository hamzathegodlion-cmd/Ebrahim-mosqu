import type { Request, Response } from 'express';
import { createApp } from '../server';

// Vercel serverless function entrypoint for the Express backend.
// API routes (/api/*) are handled here; the SPA itself is served by Vercel's
// static hosting layer from the `dist/` output of `npm run build`.
let appPromise: Promise<import('express').Express> | null = null;

function getApp() {
  // Reuse the Express app (and its in-memory rate-limit buckets) across
  // warm invocations in the same serverless instance.
  if (!appPromise) appPromise = createApp();
  return appPromise;
}

export default async function handler(req: Request, res: Response) {
  const app = await getApp();
  return app(req, res);
}
