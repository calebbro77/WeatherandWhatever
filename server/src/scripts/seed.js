// =============================================================================
// Seed script (npm run seed): upserts every recipe in data/recipes.js by name.
// Safe to re-run: existing recipes are updated, never duplicated.
// =============================================================================

import 'dotenv/config';
import mongoose from 'mongoose';
import Recipe from '../models/Recipe.js';
import recipes from '../data/recipes.js';
await mongoose.connect(process.env.MONGODB_URI);
const ops = recipes.map((r) => ({ updateOne: { filter: { name: r.name }, update: { $set: r }, upsert: true } }));
const res = await Recipe.bulkWrite(ops);
console.log(`Seed done: ${res.upsertedCount} added, ${res.modifiedCount} updated.`);
await mongoose.disconnect();
