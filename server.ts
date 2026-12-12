import express from 'express';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { initializeApp as initializeAdminApp, getApps } from 'firebase-admin/app';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';
import { z } from 'zod';
import firebaseConfig from './firebase-applet-config.json';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const adminApp =
  getApps().length > 0
    ? getApps()[0]
    : initializeAdminApp({
        projectId: firebaseConfig.projectId,
      });

const adminAuth = getAdminAuth(adminApp);

function getGenAIClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: { 'User-Agent': 'aistudio-build' },
    },
  });
}

// Simple in-memory sliding window rate limiter
const rateBuckets = new Map<string, number[]>();
const MAX_RATE_BUCKETS = 5000;
function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  // Opportunistically sweep stale keys so the map cannot grow without bound.
  if (rateBuckets.size > MAX_RATE_BUCKETS) {
    for (const [k, ts] of rateBuckets) {
      const fresh = ts.filter((t) => now - t < windowMs);
      if (fresh.length === 0) rateBuckets.delete(k);
      else rateBuckets.set(k, fresh);
    }
  }
  const timestamps = (rateBuckets.get(key) || []).filter((t) => now - t < windowMs);
  if (timestamps.length >= maxRequests) {
    rateBuckets.set(key, timestamps);
    return false;
  }
  timestamps.push(now);
  rateBuckets.set(key, timestamps);
  return true;
}

function getClientIp(req: express.Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

async function requireVerifiedAuth(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Invalid authorization token.' });
    return;
  }
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    if (!decoded.email_verified) {
      res.status(403).json({ error: 'Verified email required.' });
      return;
    }
    (req as express.Request & { authUser?: { uid: string; email?: string } }).authUser = {
      uid: decoded.uid,
      email: decoded.email,
    };
    next();
  } catch {
    res.status(401).json({ error: 'Token verification failed.' });
  }
}

const studyHelperSchema = z.object({
  question: z.string().trim().min(2).max(600),
  language: z.enum(['am', 'en', 'ar']).default('am'),
});

const nearbyPlacesSchema = z.object({
  query: z.string().trim().min(2).max(240),
  language: z.enum(['am', 'en', 'ar']).default('am'),
  lat: z.number().min(-90).max(90).optional(),
  lng: z.number().min(-180).max(180).optional(),
});

const teacherFeedbackSchema = z.object({
  studentFirstName: z.string().trim().min(1).max(60),
  currentLevel: z.string().trim().min(1).max(40),
  attendanceRate: z.number().min(0).max(100),
  calculatedScore: z.number().min(0).max(100),
  recentSurah: z.string().trim().max(100).optional(),
  language: z.enum(['am', 'en', 'ar']).default('am'),
});

const suggestionCheckSchema = z.object({
  website: z.string().max(120).optional(), // honeypot
  messageLength: z.number().int().min(1).max(2500),
});

// Builds the Express app without binding a port — used both by the local
// launcher below and by the Vercel serverless function in `api/index.ts`.
export async function createApp(): Promise<express.Express> {
  const app = express();
  // Behind a reverse proxy (Arena preview / Cloud Run / Vercel), trust the
  // forwarded IP/origin headers so rate limiting and auth checks see real
  // client details.
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '256kb' }));

  // Public suggestion anti-spam check (honeypot + rate limit)
  app.post('/api/suggestions/check', (req, res) => {
    const parsed = suggestionCheckSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ allowed: false, reason: 'Invalid submission format.' });
      return;
    }
    if (parsed.data.website && parsed.data.website.trim().length > 0) {
      // Honeypot triggered — pretend success silently or reject cleanly
      res.status(400).json({ allowed: false, reason: 'Spam filter triggered.' });
      return;
    }
    const ip = getClientIp(req);
    const ok = checkRateLimit(`suggest:${ip}`, 5, 10 * 60 * 1000);
    if (!ok) {
      res.status(429).json({
        allowed: false,
        reason: 'Too many submissions. Please wait a few minutes before sending another.',
      });
      return;
    }
    res.json({ allowed: true });
  });

  // Qur'an study companion (public educational Q&A, free-tier gemini-4-hydrogen)
  app.post('/api/ai/study-helper', async (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`study:${ip}`, 12, 5 * 60 * 1000)) {
      res.status(429).json({ error: 'Rate limit exceeded. Please try again shortly.' });
      return;
    }
    const parsed = studyHelperSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please provide a valid question.' });
      return;
    }

    const ai = getGenAIClient();
    if (!ai) {
      res.status(503).json({
        error: 'AI study helper is currently unavailable. Please configure GEMINI_API_KEY.',
      });
      return;
    }

    const langNames: Record<'am' | 'en' | 'ar', string> = {
      am: 'Amharic (አማርኛ)',
      en: 'English',
      ar: 'Arabic (العربية)',
    };

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `You are an educational Qur'an study assistant for Ibrahim Masjid (focused on Hifz, Tilawah, Muraja'ah, Tajweed, and Islamic manners).
Respond clearly, respectfully, and concisely in ${langNames[parsed.data.language]}.
Never issue binding fatwas; keep guidance practical for Qur'an learners and parents.

Question: ${parsed.data.question}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
        },
      });

      res.json({ answer: response.text || '' });
    } catch (error) {
      console.error('Gemini study-helper error:', error);
      res.status(502).json({ error: 'Unable to generate study guidance right now.' });
    }
  });

  // Google Maps Grounding for nearby places/transit around Ibrahim Masjid
  app.post('/api/ai/nearby-places', async (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`nearby:${ip}`, 10, 5 * 60 * 1000)) {
      res.status(429).json({ error: 'Rate limit exceeded. Please try again shortly.' });
      return;
    }
    const parsed = nearbyPlacesSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please enter a valid nearby search query.' });
      return;
    }

    const ai = getGenAIClient();
    if (!ai) {
      res.status(503).json({ error: 'Maps search helper is currently unavailable.' });
      return;
    }

    const lat = parsed.data.lat ?? 9.0192;
    const lng = parsed.data.lng ?? 38.7525;
    const langLabels = { am: 'Amharic', en: 'English', ar: 'Arabic' };

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Answer in ${langLabels[parsed.data.language]} with clear, helpful details about nearby landmarks, transit, or services around coordinates (${lat}, ${lng}): ${parsed.data.query}`,
        config: {
          tools: [{ googleMaps: {} }],
          toolConfig: {
            retrievalConfig: {
              latLng: { latitude: lat, longitude: lng },
            },
          },
        },
      });

      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const places = chunks
        .filter((c) => c.maps?.uri)
        .map((c) => ({
          title: c.maps?.title || 'View on Google Maps',
          uri: c.maps?.uri || '',
        }));

      res.json({
        answer: response.text || '',
        places,
      });
    } catch (error) {
      console.error('Gemini nearby-places error:', error);
      res.status(502).json({ error: 'Unable to retrieve nearby places right now.' });
    }
  });

  // Teacher Progress Feedback Drafter (requires verified Firebase Auth)
  app.post('/api/ai/teacher-feedback', requireVerifiedAuth, async (req, res) => {
    const parsed = teacherFeedbackSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid student summary metrics.' });
      return;
    }
    const ai = getGenAIClient();
    if (!ai) {
      res.status(503).json({ error: 'AI feedback helper is currently unavailable.' });
      return;
    }

    const langLabels = { am: 'Amharic', en: 'English', ar: 'Arabic' };
    const { studentFirstName, currentLevel, attendanceRate, calculatedScore, recentSurah, language } =
      parsed.data;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Draft a brief, warm, constructive 2-3 sentence Qur'an progress note in ${langLabels[language]} for a teacher to review and edit before sending to parents.
Student first name: ${studentFirstName}
Approved level: ${currentLevel}
Attendance rate: ${attendanceRate}%
Weighted score: ${calculatedScore}%
Recent Surah focus: ${recentSurah || 'Ongoing revision'}
Keep the tone encouraging, respectful, and specific to Qur'an learning.`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
        },
      });

      res.json({ draft: response.text || '' });
    } catch (error) {
      console.error('Gemini teacher-feedback error:', error);
      res.status(502).json({ error: 'Unable to draft feedback right now.' });
    }
  });

  // Unknown API routes return a clean JSON 404 (not the SPA HTML).
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Not found.' });
  });

  const isServerless = Boolean(process.env.VERCEL);
  if (process.env.NODE_ENV !== 'production' && !isServerless) {
    // Vite dev server (kept out of production/serverless bundles).
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (!isServerless) {
    // Local production: serve the built SPA from dist/.
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }
  // On Vercel (isServerless) the static SPA is served by Vercel's own static
  // hosting layer; this function only handles /api.

  // Catch-all: anything left over returns a clean JSON 404.
  app.use((_req, res) => {
    res.status(404).json({ error: 'Not found.' });
  });

  // Centralized error handler — always answer with JSON, never a stack trace.
  app.use(
    (err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
      const status =
        typeof (err as { status?: unknown })?.status === 'number'
          ? (err as { status: number }).status
          : 500;
      // Malformed JSON bodies from express.json should surface as 400, not 500.
      const isBadBody =
        status === 400 ||
        (typeof (err as { type?: unknown })?.type === 'string' &&
          (err as { type: string }).type.startsWith('entity.'));
      if (res.headersSent) return;
      if (isBadBody) {
        res.status(400).json({ error: 'Invalid request body.' });
        return;
      }
      console.error('Unhandled server error:', err);
      res.status(500).json({ error: 'Internal server error.' });
    }
  );

  return app;
}

// CLI entrypoint — only run when this file is invoked directly
// (not when imported by the Vercel serverless function in api/index.ts)
async function startServer() {
  const app = await createApp();
  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Ibrahim Masjid server running on http://localhost:${PORT}`);
  });
}

const isMain = (() => {
  try {
    return Boolean(
      process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
    );
  } catch {
    return false;
  }
})();

if (isMain) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}
