// =============================================================================
// Share card: draws today's weather, a recipe pick and the playlist onto a
// 1080×1350 canvas in the app's sticker style, and returns a PNG data URL.
// (A data: URL, not blob:, because the server's CSP allows data: images.)
// =============================================================================

const W = 1080, H = 1350;
const INK = '#18181b', PAPER = '#ffffff', SUN = '#ffd23f';
const FONT = '"Archivo Variable", system-ui, sans-serif';

// Emoji for the weather tile, by OWM condition id (night variants for clear skies).
function weatherEmoji(id, night) {
  const g = Math.floor(id / 100);
  if (g === 2) return '⛈️';
  if (g === 3 || g === 5) return '🌧️';
  if (g === 6) return '❄️';
  if (g === 7) return '🌫️';
  if (id === 800) return night ? '🌙' : '☀️';
  if (id <= 802) return night ? '☁️' : '⛅';
  return '☁️';
}

// ---- Drawing helpers ----------------------------------------------------------------
function sticker(ctx, x, y, w, h, { fill = PAPER, shadow = INK, rotate = 0, border = 5, offset = 12 } = {}) {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate((rotate * Math.PI) / 180);
  ctx.fillStyle = shadow;
  ctx.fillRect(-w / 2 + offset, -h / 2 + offset, w, h);
  ctx.fillStyle = fill;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.lineWidth = border;
  ctx.strokeStyle = INK;
  ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.restore();
}

function text(ctx, str, x, y, { size = 40, weight = 800, color = INK, align = 'left', maxWidth } = {}) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y, maxWidth);
}

// Shrinks text until it fits `maxWidth`.
function fitSize(ctx, str, start, maxWidth, weight = 900) {
  let size = start;
  do { ctx.font = `${weight} ${size}px ${FONT}`; size -= 2; } while (ctx.measureText(str).width > maxWidth && size > 20);
  return size + 2;
}

// ---- Card ------------------------------------------------------------------------------
export async function drawShareCard({ location, current, mood, unit, temp, feels, recipe, playlist, accent, moodBg }) {
  await document.fonts.load(`900 64px ${FONT}`).catch(() => {});
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  if ('fontStretch' in ctx) ctx.fontStretch = 'semi-expanded';

  // Background + dot grid
  ctx.fillStyle = moodBg || '#f7f3eb';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#0000001f';
  for (let y = 18; y < H; y += 36) for (let x = 18; x < W; x += 36) ctx.fillRect(x, y, 3, 3);

  // Title stickers
  sticker(ctx, 70, 70, 400, 110, { fill: SUN, rotate: -2 });
  text(ctx, 'WEATHER', 270, 150, { size: 72, weight: 900, align: 'center' });
  sticker(ctx, 490, 78, 96, 100, { fill: INK, rotate: 3 });
  text(ctx, '&', 538, 152, { size: 72, weight: 900, color: PAPER, align: 'center' });
  sticker(ctx, 606, 74, 420, 110, { rotate: 1.5, shadow: accent });
  text(ctx, 'WHATEVER', 816, 152, { size: 72, weight: 900, align: 'center' });

  // Weather card
  sticker(ctx, 70, 250, 940, 520, { rotate: -0.6, shadow: accent, border: 6, offset: 16 });
  ctx.fillStyle = accent;
  const badge = mood.toUpperCase();
  ctx.font = `900 30px ${FONT}`;
  ctx.fillRect(120, 300, ctx.measureText(badge).width + 36, 50);
  text(ctx, badge, 138, 336, { size: 30, weight: 900, color: PAPER });
  const city = location.name || 'Somewhere';
  text(ctx, city, 120, 440, { size: fitSize(ctx, city, 84, 600), weight: 900 });
  text(ctx, [location.region, location.country].filter(Boolean).join(', '), 120, 490, { size: 32, weight: 700, color: '#52525b' });
  text(ctx, temp, 112, 660, { size: 190, weight: 900 });
  text(ctx, `${current.description}, feels like ${feels}`.replace(/^./, (c) => c.toUpperCase()), 120, 730, { size: 34, weight: 600, maxWidth: 840 });

  // Weather tile
  const tile = { x: 760, y: 320, s: 200 };
  sticker(ctx, tile.x, tile.y, tile.s, tile.s, { fill: current.icon?.endsWith('n') ? '#2e2a5c' : SUN, rotate: 3, offset: 10 });
  ctx.font = `120px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(weatherEmoji(current.conditionId, current.icon?.endsWith('n')), tile.x + tile.s / 2, tile.y + tile.s / 2 + 8);

  // Cook + listen cards
  const pick = (x, label, title, fill, rotate) => {
    sticker(ctx, x, 850, 440, 300, { fill, rotate });
    text(ctx, label, x + 40, 920, { size: 30, weight: 900 });
    // Word-wrap the title into at most 3 lines of ≤360px.
    ctx.font = `900 48px ${FONT}`;
    const lines = [];
    for (const word of title.split(' ')) {
      const last = lines[lines.length - 1];
      if (last && ctx.measureText(`${last} ${word}`).width <= 360) lines[lines.length - 1] = `${last} ${word}`;
      else lines.push(word);
    }
    lines.slice(0, 3).forEach((l, i) => text(ctx, l, x + 40, 1000 + i * 56, { size: 48, weight: 900, maxWidth: 360 }));
  };
  pick(70, '🍲  COOK', recipe?.name || 'Something cozy', '#ffd9c2', 1.2);
  pick(570, '🎧  LISTEN', playlist?.title || 'Your soundtrack', '#e6dcff', -1);

  // Footer
  const date = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  text(ctx, `${date} · °${unit}`, W / 2, 1270, { size: 30, weight: 700, align: 'center' });

  return canvas.toDataURL('image/png');
}
