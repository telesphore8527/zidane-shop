// Page d'accueil.
import { CONFIG } from './config.js';
import { mountChrome } from './chrome.js';
import { $, esc, img, srcset, isArt, tone, photoOf, byNewest, cachedProducts, fetchProducts } from './lib.js';
import { cardHTML, ledgerHTML, skeletonHTML, bindOrder } from './card.js';
import { stepsHTML, emptyHTML, errorHTML } from './blocks.js';

mountChrome('home');

const stage = $('#stage');
const grid = $('#new-grid');
const cats = $('#cat-grid');
let products = [];
let heroKey = '';

$('#steps').innerHTML = stepsHTML();

// ---------- Catégories ----------
cats.classList.toggle('cats--bento', CONFIG.categories.length === 4);
function paintCats() {
  cats.innerHTML = CONFIG.categories
    .map((c) => {
      const n = products.filter((p) => p.category === c).length;
      const count = !products.length ? '' : n ? `${n} modèle${n > 1 ? 's' : ''}` : 'Aucun modèle pour le moment';
      return `<a class="cat" data-tone="${tone(c)}" href="/catalogue.html?categorie=${encodeURIComponent(c)}">
        <img src="${esc(CONFIG.categoryArt[c] || '')}" alt="" width="400" height="300" loading="lazy">
        <span class="cat__name">${esc(c)}</span>
        <span class="cat__count">${count}</span>
      </a>`;
    })
    .join('');
}

// ---------- Étiquette de la dernière arrivée ----------
function paintHero() {
  const p = products[0];
  if (!p) {
    stage.className = 'stage stage--empty';
    stage.innerHTML = '<p>Les premières paires arrivent bientôt.</p>';
    heroKey = '';
    return;
  }
  const key = JSON.stringify(p);
  if (key === heroKey) return; // évite de relancer l'animation si rien n'a changé
  heroKey = key;
  const src = photoOf(p);
  stage.className = 'stage';
  stage.dataset.tone = tone(p.category);
  stage.innerHTML = `<img src="${esc(img(src, 900))}" ${srcset(src, [480, 720, 960, 1200]) ? `srcset="${esc(srcset(src, [480, 720, 960, 1200]))}" sizes="(min-width:900px) 480px, 92vw"` : ''} alt="${esc(p.name)}" width="900" height="1000" fetchpriority="high" decoding="async" class="${isArt(src) ? 'is-art' : ''}">
    <div class="tag">
      <span class="tag__string"></span>
      <div class="tag__card">
        <p class="tag__label">Dernière arrivée</p>
        <p class="tag__name">${esc(p.name)}</p>
        ${ledgerHTML(p)}
        <button type="button" class="btn btn--wa btn--block" data-open="${esc(p.id)}">Commander</button>
      </div>
    </div>`;
}

function paint(list) {
  products = [...list].sort(byNewest);
  paintHero();
  paintCats();
  grid.innerHTML = products.length ? products.slice(0, 8).map(cardHTML).join('') : emptyHTML();
  grid.classList.toggle('grid', products.length > 0);
}

function showError() {
  grid.classList.remove('grid');
  grid.innerHTML = errorHTML();
}

async function load() {
  const cached = cachedProducts();
  if (cached) paint(cached);
  else grid.innerHTML = skeletonHTML(8);
  try {
    paint(await fetchProducts());
  } catch {
    if (!cached) showError();
  }
}

bindOrder(document, () => products);
grid.addEventListener('click', (e) => {
  if (e.target.closest('[data-retry]')) { grid.innerHTML = skeletonHTML(8); grid.classList.add('grid'); load(); }
});
paintCats();
load();
