// =============================================================================
// Server entry point: Express app setup, routes, error handling, MongoDB
// connection and startup. In production it also serves the built client.
// =============================================================================

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import { ApiError } from './utils/ApiError.js';
import weatherRoutes from './routes/weather.js';
import recipeRoutes from './routes/recipes.js';

// Load server/.env by path so it works whether started from the repo root
// (npm start) or from server/ (npm run dev). On Render, dashboard vars are used.
const here = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(here, '../.env') });

const app = express();
const isProd = process.env.NODE_ENV === 'production';
const clientDist = path.resolve(here, '../../client/dist');

// ---- Security & parsing middleware ------------------------------------------------
app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: { directives: {
  defaultSrc: ["'self'"], imgSrc: ["'self'", 'data:', 'https://openweathermap.org'],
  frameSrc: ['https://open.spotify.com'], styleSrc: ["'self'", "'unsafe-inline'"], scriptSrc: ["'self'"],
} } }));
app.use(cors({ origin: process.env.CLIENT_ORIGIN || false }));
app.use(express.json({ limit: '10kb' }));
app.use('/api', rateLimit({ windowMs: 60_000, limit: 100, standardHeaders: true, legacyHeaders: false }));

// ---- API routes -----------------------------------------------------------------------
app.get('/api/health', (req, res) => res.json({ status: 'ok', db: mongoose.connection.readyState === 1, timestamp: new Date().toISOString() }));
app.use('/api', weatherRoutes);
app.use('/api/recipes', recipeRoutes);
app.use('/api', (req, res, next) => next(new ApiError(404, 'Route not found.')));

// ---- Production: serve the built React client ------------------------------------------
if (isProd) {
  app.use(express.static(clientDist));
  app.use((req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

// ---- Error handler ------------------------------------------------------------------
app.use((err, req, res, next) => {
  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? 'Something went wrong.' : err.message });
});

// ---- Database ---------------------------------------------------------------------
if (process.env.MONGODB_URI) {
  mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('MongoDB connected'))
    .catch((e) => console.error('MongoDB failed:', e.message));
} else {
  console.warn('MONGODB_URI not set: recipes disabled.');
}

// ---- Start --------------------------------------------------------------------------
const port = process.env.PORT || 5000;
app.listen(port, '0.0.0.0', () => console.log(`API on :${port}`));
