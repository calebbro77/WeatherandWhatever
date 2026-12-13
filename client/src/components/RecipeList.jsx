// =============================================================================
// RecipeList: "What to cook". Diet chips, a "More ideas" shuffle, and the
// recommended recipe cards (3 at a time)
// =============================================================================

import { useEffect, useState } from 'react';
import { Shuffle } from 'lucide-react';
import RecipeCard from './RecipeCard.jsx';

const DIETS = [
  { value: '', label: 'Any diet' },
  { value: 'vegetarian', label: 'Vegetarian' },
  { value: 'vegan', label: 'Vegan' },
  { value: 'gluten-free', label: 'Gluten-free' },
  { value: 'dairy-free', label: 'Dairy-free' },
];
const PAGE = 3; // recipes shown at once

export default function RecipeList({ recipes, error, diet, onDietChange, isSaved, onToggleSave }) {
  const [page, setPage] = useState(0);
  useEffect(() => setPage(0), [recipes]);

  // ---- Paging -----------------------------------------------------------------
  const pages = Math.max(1, Math.ceil(recipes.length / PAGE));
  const shown = recipes.slice(page * PAGE, page * PAGE + PAGE);

  return (
    <section aria-labelledby="eat">
      {/* ---- Heading & controls ---- */}
      <div className="row">
        <h2 id="eat" className="section-title"><span className="hl">What to cook</span></h2>
        {pages > 1 && (
          <button className="btn" onClick={() => setPage((p) => (p + 1) % pages)}><Shuffle size={16} aria-hidden /> More ideas</button>
        )}
      </div>
      <div className="chips" role="group" aria-label="Dietary filter">
        {DIETS.map((d) => (
          <button key={d.value} className="chip" aria-pressed={diet === d.value} onClick={() => onDietChange(d.value)}>{d.label}</button>
        ))}
      </div>

      {/* ---- Status messages ---- */}
      {error && <p className="error">{error}</p>}
      {!error && recipes.length === 0 && <p className="card empty">No recipes match right now. Try a different diet filter.</p>}

      {/* ---- Recipe cards ---- */}
      <div className="recipes">
        {shown.map((r) => <RecipeCard key={r._id} recipe={r} saved={isSaved(r)} onToggleSave={onToggleSave} />)}
      </div>
      {pages > 1 && <p className="pager">Ideas {page + 1} of {pages}</p>}
    </section>
  );
}
