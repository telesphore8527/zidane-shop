// Carte produit, états de chargement et ouverture de la fiche de commande.
import { esc, num, img, srcset, isArt, isNew, tone, photoOf } from './lib.js';
import { openOrder } from './order.js';

export function ledgerHTML(p) {
  const gros = p.priceWholesale
    ? `<div class="ledger__row ledger__row--gros"><dt>Gros</dt><dd>${num(p.priceWholesale)}<small>FCFA</small></dd>${
        p.wholesaleMin > 1 ? `<span class="ledger__note">dès ${p.wholesaleMin} paires</span>` : ''
      }</div>`
    : '';
  return `<dl class="ledger">
    <div class="ledger__row"><dt>Détail</dt><dd>${num(p.priceRetail)}<small>FCFA</small></dd></div>${gros}
  </dl>`;
}

export function cardHTML(p) {
  const src = photoOf(p);
  const art = isArt(src);
  const set = srcset(src);
  return `<article class="card" data-tone="${tone(p.category)}">
    <button type="button" class="card__media" data-open="${esc(p.id)}" aria-label="Voir ${esc(p.name)}">
      ${isNew(p) ? '<span class="chip-new">Nouveau</span>' : ''}
      <img src="${esc(img(src, 480))}" ${set ? `srcset="${esc(set)}" sizes="(min-width:1080px) 280px, (min-width:720px) 30vw, 46vw"` : ''} alt="${esc(p.name)}" width="480" height="600" loading="lazy" decoding="async" class="${art ? 'is-art' : ''}">
    </button>
    <div class="card__body">
      <div>
        <p class="card__cat">${esc(p.category)}</p>
        <h3 class="card__name">${esc(p.name)}</h3>
      </div>
      ${ledgerHTML(p)}
      <button type="button" class="btn btn--wa btn--block btn--sm" data-open="${esc(p.id)}">Commander</button>
    </div>
  </article>`;
}

export const skeletonHTML = (n = 8) => Array.from({ length: n }, () => '<div class="skeleton" aria-hidden="true"></div>').join('');

/** Ouvre la fiche de commande quand on clique sur une photo ou sur « Commander ». */
export function bindOrder(root, getProducts) {
  root.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-open]');
    if (!btn) return;
    const p = getProducts().find((x) => String(x.id) === btn.dataset.open);
    if (p) openOrder(p);
  });
}
