// Aides HTTP communes aux fonctions.
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', ...headers },
  });

export function errorResponse(err) {
  if (err instanceof HttpError) return json({ error: err.message }, err.status, { 'cache-control': 'no-store' });
  console.error('[zidane-shop]', err);
  return json({ error: 'Une erreur est survenue sur le serveur. Réessayez dans un instant.' }, 500, { 'cache-control': 'no-store' });
}

/** Lit un corps JSON de taille raisonnable. */
export async function readJson(req, maxBytes = 20_000) {
  const text = await req.text();
  if (text.length > maxBytes) throw new HttpError(413, 'Requête trop volumineuse.');
  try {
    const data = JSON.parse(text || '{}');
    if (data === null || typeof data !== 'object' || Array.isArray(data)) throw new Error('bad');
    return data;
  } catch {
    throw new HttpError(400, 'Requête invalide.');
  }
}

export function env(name) {
  const v = process.env[name];
  if (!v) {
    console.error(`[zidane-shop] Variable d'environnement manquante : ${name}`);
    throw new HttpError(500, "Le serveur n'est pas encore configuré. Contactez le développeur du site.");
  }
  return v;
}
