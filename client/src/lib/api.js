// =============================================================================
// API client: thin wrapper around fetch for the Express server's /api routes
// -----------------------------------------------------------------------------
// In development Vite proxies /api to http://localhost:5000 (see vite.config.js).
// =============================================================================

export async function api(path, signal) {
  const res = await fetch(`/api${path}`, { signal });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || 'Request failed.');
  return body;
}
