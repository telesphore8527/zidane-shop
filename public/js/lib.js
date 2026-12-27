// Fonctions partagées par toutes les pages.
import { CONFIG, PLACEHOLDER_WHATSAPP } from './config.js';
import { demoProducts } from './samples.js';

if (CONFIG.shop.whatsapp === PLACEHOLDER_WHATSAPP) {
  console.warn('[Zidane Shop] Le numéro WhatsApp est encore celui d\'exemple : modifiez public/js/config.js avant la mise en ligne.');
}

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

const nf = new Intl.NumberFormat('fr-FR');
export const num = (n) => nf.format(n).replace(/[  ]/g, ' ');
export const money = (n) => `${num(n)} FCFA`;

// ---------- Images ----------
export const isArt = (url) => typeof url === 'string' && url.startsWith('/img/');
const isIK = (url) => typeof url === 'string' && /^https:\/\/[^/]*imagekit\.io\//.test(url);

/** URL d'image redimensionnée par ImageKit (les illustrations locales restent telles quelles). */
export function img(url, w = 640) {
  if (!isIK(url)) return url || '';
  const u = new URL(url);
  u.searchParams.set('tr', `w-${w},q-72,f-auto`);
  return u.toString();
}
export function srcset(url, widths = [320, 480, 640, 960]) {
  return isIK(url) ? widths.map((w) => `${img(url, w)} ${w}w`).join(', ') : '';
}
export const artFor = (category) => CONFIG.categoryArt[category] || '/img/samples/baskets-blanc.svg';
export const photoOf = (p, i = 0) => p.images?.[i] || artFor(p.category);

// ---------- Données ----------
const isNum = (v) => Number.isFinite(Number(v));
export const isNew = (p) => Date.now() - new Date(p.createdAt).getTime() < CONFIG.newDays * 864e5;
export const byNewest = (a, b) => new Date(b.createdAt) - new Date(a.createdAt);
export function tone(category) {
  const i = CONFIG.categories.indexOf(category);
  return i < 0 ? 3 : (i % 4) + 1;
}

const CACHE_KEY = 'zs:products:v1';
export function cachedProducts() {
  try {
    const j = JSON.parse(localStorage.getItem(CACHE_KEY));
    return Array.isArray(j?.list) ? j.list : null;
  } catch {
    return null;
  }
}
const isLocalPreview = () =>
  ['localhost', '127.0.0.1', '[::1]', ''].includes(location.hostname) || new URLSearchParams(location.search).has('demo');

/** Charge le catalogue. En aperçu local sans serveur, bascule sur des chaussures d'exemple. */
export async function fetchProducts() {
  if (new URLSearchParams(location.search).has('demo')) return demoProducts();
  try {
    const res = await fetch('/api/products', { headers: { accept: 'application/json' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data.products)) throw new Error('Réponse inattendue');
    const list = data.products.filter((p) => p && isNum(p.priceRetail));
    try { localStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), list })); } catch { /* stockage indisponible */ }
    return list;
  } catch (err) {
    if (isLocalPreview()) return demoProducts();
    throw err;
  }
}

// ---------- WhatsApp ----------
export const waLink = (text = '') =>
  `https://wa.me/${CONFIG.shop.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
