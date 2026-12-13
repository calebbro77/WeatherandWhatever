// =============================================================================
// Recipe model: Mongoose schema for the recipes collection
// =============================================================================

import mongoose from 'mongoose';
// Allowed tag values (weather moods match services/classify.js)
const W = ['sunny', 'hot', 'rainy', 'stormy', 'snowy', 'cold', 'cloudy', 'mild', 'windy'];
const S = ['spring', 'summer', 'autumn', 'winter'];

// ---- Schema -------------------------------------------------------------------
const schema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  description: { type: String, required: true },
  ingredients: { type: [{ item: String, quantity: String, _id: false }], validate: (v) => v.length > 0 },
  instructions: { type: [String], validate: (v) => v.length > 0 },
  preparationTime: { type: Number, required: true, min: 0 },
  cookingTime: { type: Number, required: true, min: 0 },
  servings: { type: Number, required: true, min: 1 },
  category: { type: String, required: true },
  cuisine: { type: String, default: 'Global' },
  dietaryTags: [String],
  weatherTags: { type: [{ type: String, enum: W }], required: true },
  seasonTags: [{ type: String, enum: S }],
  temperaturePreference: { type: String, enum: ['hot', 'warm', 'cool', 'cold', 'any'], default: 'any' },
  imageUrl: { type: String, default: '' },
  sourceUrl: String,
}, { timestamps: true });
export default mongoose.model('Recipe', schema);
