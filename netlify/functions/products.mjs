// Catalogue public : GET /api/products
import { listProducts } from './_shared/db.mjs';
import { json, errorResponse, HttpError } from './_shared/http.mjs';

export default async (req) => {
  try {
    if (req.method !== 'GET') throw new HttpError(405, 'Méthode non autorisée.');
    const products = await listProducts();
    return json({ products }, 200, {
      // Le réseau de Netlify garde la réponse 1 minute : le site reste rapide et économe en crédits.
      'cache-control': 'public, max-age=0, must-revalidate',
      'netlify-cdn-cache-control': 'public, s-maxage=60, stale-while-revalidate=120',
    });
  } catch (err) {
    return errorResponse(err);
  }
};

export const config = { path: '/api/products' };
