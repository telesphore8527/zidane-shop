// Fiche produit + commande : prépare un message WhatsApp déjà rempli.
import { CONFIG } from './config.js';
import { esc, num, money, img, srcset, isArt, tone, photoOf, waLink } from './lib.js';
import { icon } from './icons.js';

let dlg = null;
let opener = null;

function ensureDialog() {
  if (dlg) return dlg;
  dlg = document.createElement('dialog');
  dlg.className = 'sheet';
  dlg.setAttribute('aria-labelledby', 'sheet-title');
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => {
    dlg.innerHTML = '';
    if (opener && document.contains(opener)) opener.focus();
    opener = null;
    const url = new URL(location.href);
    if (url.searchParams.has('produit')) {
      url.searchParams.delete('produit');
      history.replaceState(null, '', url);
    }
  });
  document.body.append(dlg);
  return dlg;
}

const photoTag = (url, w, cls = '') =>
  `<img src="${esc(img(url, w))}" ${srcset(url, [480, 720, 960, 1200]) ? `srcset="${esc(srcset(url, [480, 720, 960, 1200]))}" sizes="(min-width:860px) 490px, 100vw"` : ''} alt="" class="${isArt(url) ? 'is-art ' : ''}${cls}" decoding="async">`;

export function openOrder(p) {
  const d = ensureDialog();
  opener = document.activeElement;

  const hasGros = Number(p.priceWholesale) > 0;
  const minGros = Math.max(1, Number(p.wholesaleMin) || 1);
  const sizes = Array.isArray(p.sizes) ? p.sizes.map(Number) : [];
  const colors = Array.isArray(p.colors) ? p.colors : [];
  const photos = p.images?.length ? p.images : [photoOf(p)];

  const st = { mode: 'detail', qty: 1, sizes: [], color: colors[0] || '', delivery: false, address: '' };
  const unit = () => (st.mode === 'gros' ? Number(p.priceWholesale) : Number(p.priceRetail));
  const minQty = () => (st.mode === 'gros' ? minGros : 1);

  d.innerHTML = `<div class="sheet__inner">
    <button type="button" class="sheet__close" data-close aria-label="Fermer">${icon.close()}</button>
    <div class="sheet__gallery" data-tone="${tone(p.category)}">
      <div class="sheet__photo" id="sh-photo">${photoTag(photos[0], 960)}</div>
      ${photos.length > 1 ? `<div class="thumbs" role="group" aria-label="Photos de la chaussure">${photos
        .map((u, i) => `<button type="button" data-photo="${i}" aria-label="Photo ${i + 1}" aria-current="${i === 0}">${photoTag(u, 160)}</button>`)
        .join('')}</div>` : ''}
    </div>
    <form class="sheet__form" novalidate>
      <div>
        <p class="card__cat">${esc(p.category)}</p>
        <h2 class="sheet__title" id="sheet-title">${esc(p.name)}</h2>
        ${p.description ? `<p class="sheet__desc">${esc(p.description)}</p>` : ''}
        ${hasGros ? '' : `<p class="sheet__desc"><b>${money(p.priceRetail)}</b> la paire</p>`}
      </div>

      ${hasGros ? `<fieldset class="seg">
        <legend>Vous achetez</legend>
        <label><input type="radio" name="mode" value="detail" checked><b>Au détail</b><small>${money(p.priceRetail)} la paire</small></label>
        <label><input type="radio" name="mode" value="gros"><b>En gros</b><small>${money(p.priceWholesale)} la paire${minGros > 1 ? `, dès ${minGros} paires` : ''}</small></label>
      </fieldset>` : ''}

      <div class="field">
        <span id="qty-label">Quantité (paires)</span>
        <div class="qty" role="group" aria-labelledby="qty-label">
          <button type="button" data-qty="-1" aria-label="Retirer une paire">${icon.minus()}</button>
          <input type="number" inputmode="numeric" id="sh-qty" min="1" max="999" value="1" aria-labelledby="qty-label">
          <button type="button" data-qty="1" aria-label="Ajouter une paire">${icon.plus()}</button>
        </div>
        <p class="fine" id="sh-hint" hidden></p>
      </div>

      ${sizes.length ? '<fieldset class="notches" id="sh-sizes"></fieldset>' : ''}

      ${colors.length > 1 ? `<label class="field"><span>Couleur</span><select class="select" name="color">${colors
        .map((c) => `<option value="${esc(c)}">${esc(c)}</option>`)
        .join('')}</select></label>` : ''}

      <div>
        <label class="check"><input type="checkbox" name="delivery"> Livraison à domicile</label>
        <label class="field" id="sh-addr" hidden><span>Quartier ou adresse</span><input class="input" name="address" autocomplete="street-address" maxlength="120"></label>
      </div>

      <div class="total" aria-live="polite"><span>Total</span><strong id="sh-total"></strong></div>
      <p class="form-error" id="sh-error" role="alert" hidden></p>
      <button type="submit" class="btn btn--wa btn--block">${icon.chat()} Commander sur WhatsApp</button>
      <p class="fine">Le message s'ouvre dans WhatsApp, déjà rempli. Vous ne payez rien en ligne.</p>
    </form>
  </div>`;

  const $ = (s) => d.querySelector(s);
  const form = $('form');
  const qtyInput = $('#sh-qty');

  function renderSizes() {
    const box = $('#sh-sizes');
    if (!box) return;
    const multi = st.mode === 'gros';
    box.innerHTML = `<legend>${multi ? 'Pointures (plusieurs possibles)' : 'Pointure'}</legend>${sizes
      .map((s) => `<label class="notch"><input type="${multi ? 'checkbox' : 'radio'}" name="size" value="${s}" ${st.sizes.includes(s) ? 'checked' : ''}><span>${s}</span></label>`)
      .join('')}`;
  }

  function sync() {
    qtyInput.value = st.qty;
    qtyInput.min = minQty();
    const hint = $('#sh-hint');
    hint.hidden = st.mode !== 'gros' || minGros < 2;
    hint.textContent = `Minimum en gros : ${minGros} paires.`;
    $('#sh-total').textContent = money(unit() * st.qty);
  }

  function clampQty(v) {
    const n = Math.floor(Number(v));
    return Math.min(999, Math.max(minQty(), Number.isFinite(n) ? n : minQty()));
  }

  function message() {
    const gros = st.mode === 'gros';
    const lines = [
      `Bonjour ${CONFIG.shop.name}, je souhaite commander :`,
      `• Modèle : ${p.name} (${p.category})`,
      `• Achat : ${gros ? 'en gros' : 'au détail'}`,
      `• Quantité : ${st.qty} paire${st.qty > 1 ? 's' : ''}`,
    ];
    if (sizes.length) lines.push(`• Pointure${gros ? 's' : ''} : ${st.sizes.length ? [...st.sizes].sort((a, b) => a - b).join(', ') : 'à préciser'}`);
    if (st.color) lines.push(`• Couleur : ${st.color}`);
    lines.push(
      `• Prix : ${money(unit())} la paire`,
      `• Total : ${money(unit() * st.qty)}`,
      `• Livraison à domicile : ${st.delivery ? `oui${st.address.trim() ? ` (${st.address.trim()})` : ''}` : 'non'}`,
      '',
      `Lien : ${location.origin}/catalogue.html?produit=${p.id}`,
      'Merci !',
    );
    return lines.join('\n');
  }

  $('.sheet__inner').addEventListener('click', (e) => {
    const t = e.target.closest('[data-close],[data-qty],[data-photo]');
    if (!t) return;
    if (t.hasAttribute('data-close')) d.close();
    if (t.dataset.qty) { st.qty = clampQty(st.qty + Number(t.dataset.qty)); sync(); }
    if (t.dataset.photo) {
      const i = Number(t.dataset.photo);
      $('#sh-photo').innerHTML = photoTag(photos[i], 960);
      d.querySelectorAll('[data-photo]').forEach((b) => b.setAttribute('aria-current', String(Number(b.dataset.photo) === i)));
    }
  });

  qtyInput.addEventListener('input', () => {
    const n = Math.floor(Number(qtyInput.value));
    if (Number.isFinite(n) && n >= 1) { st.qty = Math.min(999, n); $('#sh-total').textContent = money(unit() * st.qty); }
  });
  qtyInput.addEventListener('change', () => { st.qty = clampQty(qtyInput.value); sync(); });

  form.addEventListener('change', (e) => {
    const t = e.target;
    if (t.name === 'mode') {
      st.mode = t.value;
      if (st.mode === 'detail') st.sizes = st.sizes.slice(0, 1);
      st.qty = minQty();
      renderSizes();
      sync();
    } else if (t.name === 'size') {
      st.sizes = [...form.querySelectorAll('input[name="size"]:checked')].map((i) => Number(i.value));
    } else if (t.name === 'color') {
      st.color = t.value;
    } else if (t.name === 'delivery') {
      st.delivery = t.checked;
      $('#sh-addr').hidden = !t.checked;
      if (t.checked) $('#sh-addr input').focus();
    }
  });
  form.addEventListener('input', (e) => { if (e.target.name === 'address') st.address = e.target.value; });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const err = $('#sh-error');
    err.hidden = true;
    st.qty = clampQty(qtyInput.value);
    if (sizes.length && st.mode === 'detail' && st.sizes.length !== 1) {
      err.textContent = 'Choisissez une pointure pour continuer.';
      err.hidden = false;
      form.querySelector('input[name="size"]')?.focus();
      return;
    }
    const a = document.createElement('a');
    a.href = waLink(message());
    a.target = '_blank';
    a.rel = 'noopener';
    document.body.append(a);
    a.click();
    a.remove();
  });

  renderSizes();
  sync();
  d.showModal();
  $('.sheet__inner').scrollTop = 0;
}
