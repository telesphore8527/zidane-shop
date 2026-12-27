// Contrôle des données reçues de l'espace privé. Les messages s'affichent tels quels à la propriétaire.
import { HttpError } from './http.mjs';
import { isOurImage } from './imagekit.mjs';

const bad = (msg) => new HttpError(400, msg);
const clean = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();

function text(v, label, min, max) {
  const s = clean(v);
  if (s.length < min) throw bad(min === 1 ? `${label} est obligatoire.` : `${label} doit contenir au moins ${min} caractères.`);
  if (s.length > max) throw bad(`${label} est trop long (${max} caractères au maximum).`);
  return s;
}

function money(v, label, { optional = false } = {}) {
  if (optional && (v === null || v === undefined || v === '')) return null;
  const n = Number(v);
  if (!Number.isInteger(n) || n < 1 || n > 100_000_000) throw bad(`${label} doit être un nombre entier, sans virgule.`);
  return n;
}

export function parseProduct(body) {
  const name = text(body.name, 'Le nom', 2, 80);
  const category = text(body.category, 'La catégorie', 1, 40);
  const description = String(body.description ?? '').replace(/\r/g, '').trim();
  if (description.length > 600) throw bad('La description est trop longue (600 caractères au maximum).');

  const priceRetail = money(body.priceRetail, 'Le prix au détail');
  const priceWholesale = money(body.priceWholesale, 'Le prix de gros', { optional: true });
  if (priceWholesale !== null && priceWholesale > priceRetail) throw bad('Le prix de gros ne peut pas dépasser le prix au détail.');
  let wholesaleMin = null;
  if (priceWholesale !== null) {
    wholesaleMin = Number(body.wholesaleMin ?? 1);
    if (!Number.isInteger(wholesaleMin) || wholesaleMin < 1 || wholesaleMin > 10_000) throw bad('Le minimum en gros doit être un nombre de paires entier.');
  }

  const sizes = [...new Set((Array.isArray(body.sizes) ? body.sizes : []).map(Number))];
  if (sizes.length > 40 || sizes.some((s) => !Number.isInteger(s) || s < 15 || s > 60)) throw bad('Les pointures ne sont pas valides.');
  sizes.sort((a, b) => a - b);

  const colors = [...new Set((Array.isArray(body.colors) ? body.colors : []).map(clean).filter(Boolean))];
  if (colors.length > 10 || colors.some((c) => c.length > 30)) throw bad('Les couleurs ne sont pas valides (10 au maximum, 30 caractères chacune).');

  const imgs = Array.isArray(body.images) ? body.images : [];
  if (imgs.length < 1) throw bad('Ajoutez au moins une photo.');
  if (imgs.length > 4) throw bad('Quatre photos au maximum.');
  const images = imgs.map((i) => {
    if (!isOurImage(i?.url, i?.fileId)) throw bad("Une photo n'a pas été envoyée correctement. Réessayez de l'ajouter.");
    return { url: i.url, fileId: i.fileId };
  });

  return { name, category, description, priceRetail, priceWholesale, wholesaleMin, sizes, colors, images };
}
