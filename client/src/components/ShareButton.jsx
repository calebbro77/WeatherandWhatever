// =============================================================================
// ShareButton: builds a share image (lib/shareCard.js) and opens a preview
// with Share (phones / supported browsers), Download and Copy text options
// =============================================================================

import { useRef, useState } from 'react';
import { Share2, Download, Copy, Check, X } from 'lucide-react';
import { drawShareCard } from '../lib/shareCard.js';
import { fmtTemp } from '../lib/format.js';

export default function ShareButton({ data, unit, recipe, playlist }) {
  const dialogRef = useRef(null);
  const [image, setImage] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const { location, current, mood } = data;
  const temp = fmtTemp(current.tempC, unit);
  const summary = `${location.name}: ${temp} and ${current.description}. Cooking ${recipe?.name || 'something cozy'}, listening to ${playlist?.title || 'a good playlist'}. via Weather & Whatever`;

  // ---- Build the image and open the preview -----------------------------------------
  async function open() {
    setBusy(true); setError(''); setCopied(false);
    try {
      const css = getComputedStyle(document.documentElement);
      setImage(await drawShareCard({
        location, current, mood, unit, temp, feels: fmtTemp(current.feelsLikeC, unit), recipe, playlist,
        accent: css.getPropertyValue('--accent').trim() || '#9c5f3a',
        moodBg: css.getPropertyValue('--mood-bg').trim() || '#f7f3eb', // always the light tint: images look best light
      }));
      dialogRef.current?.showModal();
    } catch {
      setError('Could not create the share image.');
    } finally {
      setBusy(false);
    }
  }

  // ---- Actions ----------------------------------------------------------------------
  const fileName = `weather-and-whatever-${(location.name || 'today').toLowerCase().replace(/\W+/g, '-')}.png`;
  const canShareFiles = typeof navigator.canShare === 'function';

  async function shareNative() {
    try {
      // Decode the data URL directly (fetch() on it would be blocked by the CSP's connect-src).
      const bytes = Uint8Array.from(atob(image.split(',')[1]), (c) => c.charCodeAt(0));
      const file = new File([bytes], fileName, { type: 'image/png' });
      if (navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: 'Weather & Whatever', text: summary });
      else await navigator.share({ title: 'Weather & Whatever', text: summary });
    } catch (e) {
      if (e.name !== 'AbortError') setError('Sharing is not available here. Try Download instead.');
    }
  }

  async function copyText() {
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setError('Could not copy. Your browser blocked clipboard access.');
    }
  }

  // ---- Render -----------------------------------------------------------------------
  return (
    <>
      <button className="btn btn-sun" onClick={open} disabled={busy}>
        <Share2 size={16} aria-hidden /> {busy ? 'Making image…' : 'Share today'}
      </button>
      {error && !image && <span className="note" role="alert">{error}</span>}

      <dialog ref={dialogRef} className="share-dialog" aria-labelledby="share-title" onClose={() => setError('')}>
        <h2 id="share-title">
          <span className="hl">Share today</span>
          <button className="btn btn-icon" onClick={() => dialogRef.current?.close()} aria-label="Close"><X size={18} aria-hidden /></button>
        </h2>
        {image && <img src={image} alt={`Share card: ${summary}`} width="1080" height="1350" />}
        <div className="share-actions">
          {canShareFiles && <button className="btn btn-dark" onClick={shareNative}><Share2 size={16} aria-hidden /> Share…</button>}
          <a className="btn" href={image} download={fileName}><Download size={16} aria-hidden /> Download PNG</a>
          <button className="btn" onClick={copyText}>
            {copied ? <><Check size={16} aria-hidden /> Copied!</> : <><Copy size={16} aria-hidden /> Copy text</>}
          </button>
        </div>
        {error && <p className="note" role="alert">{error}</p>}
      </dialog>
    </>
  );
}
