// =============================================================================
// Recipe routes (all need a MongoDB connection)
//   GET /api/recipes/recommendations?mood=&season=&temp=&diet=&limit=
//   GET /api/recipes?weather=&season=&diet=
//   GET /api/recipes/:id
// =============================================================================

import { Router } from 'express';
import mongoose from 'mongoose';
import Recipe from '../models/Recipe.js';
import { ApiError, asyncHandler } from '../utils/ApiError.js';
import { recommend } from '../services/recommend.js';

const router = Router();
const DIETS = ['vegetarian', 'vegan', 'gluten-free', 'dairy-free'];

// ---- Middleware: fail fast with 503 when the database is down ------------------------
router.use((req, res, next) => (
  mongoose.connection.readyState === 1 ? next() : next(new ApiError(503, 'Recipe database is unavailable.'))
));

// ---- GET /api/recipes/recommendations ----------------------------------------------
// Registered before /:id so "recommendations" is never read as an id.
router.get('/recommendations', asyncHandler(async (req, res) => {
  const { mood, season, temp } = req.query;
  const diet = String(req.query.diet || '').split(',').filter(Boolean);
  if (diet.some((d) => !DIETS.includes(d))) throw new ApiError(400, `diet must be from: ${DIETS.join(', ')}`);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 3, 1), 12); // 1–12, default 3
  const all = await Recipe.find().lean();
  res.json({ recipes: recommend(all, { mood, season, tempC: temp === undefined ? undefined : Number(temp) }, diet, limit) });
}));

// ---- GET /api/recipes ---------------------------------------------------------------
router.get('/', asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.weather) filter.weatherTags = String(req.query.weather);
  if (req.query.season) filter.seasonTags = String(req.query.season);
  if (req.query.diet) filter.dietaryTags = { $all: String(req.query.diet).split(',') };
  res.json({ recipes: await Recipe.find(filter).limit(50).lean() });
}));

// ---- GET /api/recipes/:id -----------------------------------------------------------
router.get('/:id', asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(400, 'Invalid recipe id.');
  const recipe = await Recipe.findById(req.params.id).lean();
  if (!recipe) throw new ApiError(404, 'Recipe not found.');
  res.json(recipe);
}));

export default router;
