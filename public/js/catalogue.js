// Page catalogue : filtres par catégorie, pointure et recherche.
import { CONFIG } from './config.js';
import { mountChrome } from './chrome.js';
import { $, esc, byNewest, cachedProducts, fetchProducts } from './lib.js';
import { cardHTML, skeletonHTML, bindOrder } from './card.js';
import { openOrder } from './order.js';
import { emptyHTML, errorHTML } from './blocks.js';

mountChrome('catalogue');

const chips = $('#chips');
const sizeSel = $('#size');
const search = $('#q');
const count = $('#count');
const grid = $('#grid');

const params = new URLSearchParams(location.search);
const f = {
  cat: CONFIG.categories.includes(params.get('categorie')) ? params.get('categorie') : '',
  size: '',
  q: '',
};
let products = [];
let shown = [];
let deepLinkDone = false;

const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');

function paintChips() {
  chips.innerHTML = ['', ...CONFIG.categories]
    .map((c) => `<button type="button" class="chip" data-cat="${esc(c)}" aria-pressed="${f.cat === c}">${c ? esc(c) : 'Tout'}</button>`)
    .join('');
}

function paintSizes() {
  const all = [...new Set(products.flatMap((p) => p.sizes || []))].sort((a, b) => a - b);
  sizeSel.innerHTML = `<option value="">Toutes</option>${all.map((s) => `<option value="${s}">${s}</option>`).join('')}`;
  if (!all.includes(Number(f.size))) f.size = '';
  sizeSel.value = f.size;
}

function render() {
  const q = norm(f.q.trim());
  shown = products.filter(
    (p) =>
      (!f.cat || p.category === f.cat) &&
      (!f.size || (p.sizes || []).includes(Number(f.size))) &&
      (!q || norm(`${p.name} ${p.category} ${p.description || ''}`).includes(q)),
  );
  const n = shown.length;
  count.textContent = products.length ? `${n} modèle${n > 1 ? 's' : ''}${f.cat ? ` dans ${f.cat}` : ''}` : '';
  if (n) {
    grid.className = 'grid';
    grid.innerHTML = shown.map(cardHTML).join('');
  } else {
    grid.className = '';
    grid.innerHTML = products.length
      ? emptyHTML('Aucune chaussure ne correspond', 'Essayez une autre catégorie ou une autre pointure, ou demandez-nous sur WhatsApp.', true)
      : emptyHTML();
  }
}

function syncUrl() {
  const url = new URL(location.href);
  if (f.cat) url.searchParams.set('categorie', f.cat);
  else url.searchParams.delete('categorie');
  history.replaceState(null, '', url);
}

function paint(list) {
  products = [...list].sort(byNewest);
  paintSizes();
  render();
  const id = params.get('produit');
  if (id && !deepLinkDone) {
    deepLinkDone = true;
    const p = products.find((x) => String(x.id) === id);
    if (p) openOrder(p);
  }
}

async function load() {
  const cached = cachedProducts();
  if (cached) paint(cached);
  else { grid.className = 'grid'; grid.innerHTML = skeletonHTML(8); }
  try {
    paint(await fetchProducts());
  } catch {
    if (!cached) { grid.className = ''; grid.innerHTML = errorHTML(); }
  }
}

chips.addEventListener('click', (e) => {
  const b = e.target.closest('[data-cat]');
  if (!b) return;
  f.cat = b.dataset.cat;
  paintChips();
  syncUrl();
  render();
});
sizeSel.addEventListener('change', () => { f.size = sizeSel.value; render(); });
search.addEventListener('input', () => { f.q = search.value; render(); });
grid.addEventListener('click', (e) => {
  if (e.target.closest('[data-retry]')) { grid.className = 'grid'; grid.innerHTML = skeletonHTML(8); load(); }
  if (e.target.closest('[data-reset]')) {
    f.cat = ''; f.size = ''; f.q = ''; search.value = '';
    paintChips(); paintSizes(); syncUrl(); render();
  }
});
bindOrder(document, () => products);

paintChips();
load();
