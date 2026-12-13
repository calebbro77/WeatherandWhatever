// =============================================================================
// RecipeCard: one recipe sticker. Save heart, expandable "Let's cook" view
// with tick-off ingredient and step checklists. Used by RecipeList and Cookbook.
// =============================================================================

import { useState } from 'react';
import { Clock, Users, ChefHat, Heart } from 'lucide-react';

export default function RecipeCard({ recipe: r, saved, onToggleSave }) {
  const [open, setOpen] = useState(false);
  const [checked, setChecked] = useState({}); // "i3" / "s1" → true

  // ---- Checklist item ---------------------------------------------------------------
  const toggle = (id) => setChecked((c) => ({ ...c, [id]: !c[id] }));
  const checkItem = (id, text) => (
    <li key={id}>
      <label className={`check ${checked[id] ? 'done' : ''}`}>
        <input type="checkbox" checked={!!checked[id]} onChange={() => toggle(id)} />
        <span>{text}</span>
      </label>
    </li>
  );

  return (
    <article className={`card card-lift recipe ${open ? 'open' : ''}`}>
      {/* ---- Header: tags + save ---- */}
      <div className="recipe-top">
        <div className="badges">
          <span className="badge">{r.category}</span>
          <span className="badge">{r.cuisine}</span>
        </div>
        <button
          className={`heart ${saved ? 'on' : ''}`} onClick={() => onToggleSave(r)}
          aria-pressed={saved} aria-label={saved ? `Remove ${r.name} from cookbook` : `Save ${r.name} to cookbook`}
        >
          <Heart size={18} aria-hidden fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>

      {/* ---- Summary ---- */}
      <h3 className="title"><span className="hl">{r.name}</span></h3>
      <p className="quote">“{r.description}”</p>
      <p className="meta">
        <span><Clock size={14} aria-hidden /> {r.preparationTime + r.cookingTime} min</span>
        <span><Users size={14} aria-hidden /> Serves {r.servings}</span>
      </p>
      {r.dietaryTags?.length > 0 && (
        <div className="badges">{r.dietaryTags.map((t) => <span key={t} className="badge badge-soft">{t}</span>)}</div>
      )}
      <button className="btn btn-dark btn-block" aria-expanded={open} onClick={() => setOpen(!open)}>
        <ChefHat size={16} aria-hidden /> {open ? 'Hide recipe' : "Let's cook"}
      </button>

      {/* ---- Full recipe ---- */}
      {open && (
        <div className="recipe-body">
          <h4>Ingredients <small>tap to tick off</small></h4>
          <ul className="checklist">{r.ingredients.map((i, k) => checkItem(`i${k}`, `${i.quantity} ${i.item}`))}</ul>
          <h4>Method</h4>
          <ol className="checklist">{r.instructions.map((s, k) => checkItem(`s${k}`, s))}</ol>
        </div>
      )}
    </article>
  );
}
