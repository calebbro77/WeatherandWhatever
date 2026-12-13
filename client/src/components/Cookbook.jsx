// =============================================================================
// Cookbook: recipes the user saved with the heart button. Stored in
// localStorage by App.jsx, so they stay put between visits and cities.
// =============================================================================

import { BookHeart } from 'lucide-react';
import RecipeCard from './RecipeCard.jsx';

export default function Cookbook({ recipes, onToggleSave }) {
  return (
    <section aria-labelledby="book">
      <h2 id="book" className="section-title">
        <BookHeart size={24} aria-hidden /> <span className="hl">My cookbook</span>
        {recipes.length > 0 && <span className="count">{recipes.length}</span>}
      </h2>

      {recipes.length === 0
        ? <p className="card empty">Tap the ♥ on any recipe to save it here.</p>
        : (
          <div className="recipes">
            {recipes.map((r) => <RecipeCard key={r._id} recipe={r} saved onToggleSave={onToggleSave} />)}
          </div>
        )}
    </section>
  );
}
