// Espace privé : /api/admin/*  (connexion, liste, ajout, suppression, signature ImageKit)
import { deleteProduct, insertProduct, listProducts } from './_shared/db.mjs';
import { HttpError, errorResponse, json, readJson } from './_shared/http.mjs';
import {
  checkRateLimit, clearFailures, createToken, passwordMatches, recordFailure, requireAdmin,
} from './_shared/auth.mjs';
import { deleteFile, uploadAuth } from './_shared/imagekit.mjs';
import { parseProduct } from './_shared/validate.mjs';

const NO_STORE = { 'cache-control': 'no-store' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function login(req, ctx) {
  const key = ctx?.ip || req.headers.get('x-nf-client-connection-ip') || 'inconnu';
  checkRateLimit(key);
  const { password } = await readJson(req, 1_000);
  if (typeof password !== 'string' || !password || !passwordMatches(password)) {
    recordFailure(key);
    await sleep(800);
    throw new HttpError(401, 'Mot de passe incorrect.');
  }
  clearFailures(key);
  return json(createToken(), 200, NO_STORE);
}

export default async (req, ctx) => {
  try {
    const route = new URL(req.url).pathname.replace(/^\/api\/admin\/?/, '').replace(/\/$/, '');

    if (route === 'login' && req.method === 'POST') return await login(req, ctx);

    requireAdmin(req);

    if (route === 'products' && req.method === 'GET') {
      return json({ products: await listProducts() }, 200, NO_STORE);
    }

    if (route === 'products' && req.method === 'POST') {
      const product = await insertProduct(parseProduct(await readJson(req)));
      return json({ product }, 201, NO_STORE);
    }

    if (route === 'products' && req.method === 'DELETE') {
      const id = Number(new URL(req.url).searchParams.get('id'));
      if (!Number.isInteger(id) || id < 1) throw new HttpError(400, 'Identifiant invalide.');
      const images = await deleteProduct(id);
      if (!images) throw new HttpError(404, 'Cette chaussure a déjà été supprimée.');
      // Libère l'espace photo : un échec ici ne bloque pas la suppression.
      await Promise.allSettled(images.map((i) => deleteFile(i.fileId)));
      return json({ ok: true }, 200, NO_STORE);
    }

    if (route === 'imagekit-auth' && req.method === 'GET') {
      return json(uploadAuth(), 200, NO_STORE);
    }

    throw new HttpError(404, 'Introuvable.');
  } catch (err) {
    return errorResponse(err);
  }
};

export const config = { path: '/api/admin/*' };
