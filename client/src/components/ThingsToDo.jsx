// =============================================================================
// ThingsToDo: three weather-matched activity ideas, with a shuffle button and
// an indoors / outdoors filter
// =============================================================================

import { useEffect, useMemo, useState } from 'react';
import { Shuffle, Home, Trees } from 'lucide-react';
import { ACTIVITIES } from '../data/activities.js';

const SHOW = 3;
const FILTERS = [{ value: 'all', label: 'Anything' }, { value: 'in', label: 'Indoors' }, { value: 'out', label: 'Outdoors' }];

// Random sample of `k` items, different order each call.
function sample(list, k) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]]; }
  return copy.slice(0, k);
}

export default function ThingsToDo({ mood }) {
  const [place, setPlace] = useState('all');
  const [seed, setSeed] = useState(0); // bump to reshuffle
  useEffect(() => setPlace('all'), [mood]);

  // ---- Pick ideas -------------------------------------------------------------
  const pool = useMemo(() => {
    const ideas = ACTIVITIES[mood] || ACTIVITIES.mild;
    return place === 'all' ? ideas : ideas.filter((x) => x.place === place);
  }, [mood, place]);
  const ideas = useMemo(() => sample(pool, SHOW), [pool, seed]); // seed is only a reshuffle trigger

  return (
    <section aria-labelledby="todo">
      {/* ---- Heading & controls ---- */}
      <div className="row">
        <h2 id="todo" className="section-title"><span className="hl">Things to do</span></h2>
        <button className="btn btn-sun" onClick={() => setSeed((s) => s + 1)} disabled={pool.length <= SHOW}>
          <Shuffle size={16} aria-hidden /> Shuffle
        </button>
      </div>
      <div className="chips" role="group" aria-label="Indoors or outdoors">
        {FILTERS.map((f) => (
          <button key={f.value} className="chip" aria-pressed={place === f.value} onClick={() => setPlace(f.value)}>{f.label}</button>
        ))}
      </div>

      {/* ---- Idea cards ---- */}
      {ideas.length === 0
        ? <p className="card empty">No {place === 'in' ? 'indoor' : 'outdoor'} ideas for {mood} weather. Try “Anything”.</p>
        : (
          <div className="activities" key={`${mood}-${place}-${seed}`}>
            {ideas.map((x) => (
              <article key={x.title} className="card card-lift activity">
                <span className="badge">{x.place === 'in' ? <><Home size={12} aria-hidden /> Indoors</> : <><Trees size={12} aria-hidden /> Outdoors</>}</span>
                <h3 className="title">{x.title}</h3>
                <p>{x.detail}</p>
              </article>
            ))}
          </div>
        )}
    </section>
  );
}
