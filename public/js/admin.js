// Espace privé : connexion, ajout (avec photos) et suppression de chaussures.
import { CONFIG } from './config.js';
import { $, esc, num, img } from './lib.js';
import { icon } from './icons.js';

const TOKEN_KEY = 'zs:admin';
const MAX_PHOTOS = 4;
const PUBLISH_LABEL = 'Publier la chaussure';

class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// ---------- Session ----------
let memorySession = null;
const session = {
  get() {
    let s = memorySession;
    try { s = JSON.parse(localStorage.getItem(TOKEN_KEY)) || s; } catch { /* stockage indisponible */ }
    return s && s.exp * 1000 > Date.now() ? s : null;
  },
  set(s) {
    memorySession = s;
    try { localStorage.setItem(TOKEN_KEY, JSON.stringify(s)); } catch { /* stockage indisponible */ }
  },
  clear() {
    memorySession = null;
    try { localStorage.removeItem(TOKEN_KEY); } catch { /* stockage indisponible */ }
  },
};

async function api(path, { method = 'GET', body } = {}) {
  const s = session.get();
  let res;
  try {
    res = await fetch(path, {
      method,
      headers: { ...(body ? { 'content-type': 'application/json' } : {}), ...(s ? { authorization: `Bearer ${s.token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'Pas de connexion. Vérifiez votre internet, puis réessayez.');
  }
  let data = null;
  try { data = await res.json(); } catch { /* corps vide */ }
  if (!res.ok) {
    if (res.status === 401 && path !== '/api/admin/login') logout('Votre session a expiré. Reconnectez-vous.');
    throw new ApiError(res.status, data?.error || 'Une erreur est survenue. Réessayez.');
  }
  return data;
}

// ---------- Interface ----------
const loginEl = $('#login');
const appEl = $('#app');
const logoutBtn = $('#logout');

function toast(message, isError = false) {
  const t = document.createElement('div');
  t.className = `toast${isError ? ' toast--error' : ''}`;
  t.setAttribute('role', isError ? 'alert' : 'status');
  t.textContent = message;
  document.body.append(t);
  setTimeout(() => t.remove(), isError ? 6000 : 3500);
}

function setError(el, message) {
  el.textContent = message || '';
  el.hidden = !message;
}

function showLogin(message = '') {
  appEl.hidden = true;
  logoutBtn.hidden = true;
  loginEl.hidden = false;
  setError($('#login-error'), message);
  $('#login-form input').focus();
}

function logout(message = '') {
  session.clear();
  showLogin(message);
}

function startApp() {
  loginEl.hidden = true;
  appEl.hidden = false;
  logoutBtn.hidden = false;
  loadList();
}

// ---------- Connexion ----------
$('#login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.currentTarget;
  const btn = form.querySelector('button');
  setError($('#login-error'), '');
  btn.disabled = true;
  try {
    const s = await api('/api/admin/login', { method: 'POST', body: { password: form.password.value } });
    session.set(s);
    form.reset();
    startApp();
  } catch (err) {
    setError($('#login-error'), err.message);
    form.password.select();
  } finally {
    btn.disabled = false;
  }
});
logoutBtn.addEventListener('click', () => logout());

// ---------- Formulaire d'ajout ----------
const addForm = $('#add-form');
const addError = $('#add-error');
const publishBtn = $('#publish');
const progressEl = $('#progress');
const previewsEl = $('#previews');
let photos = []; // { id, file, previewUrl, uploaded? }
let photoSeq = 0;
let busy = false;
const fld = (n) => addForm.elements.namedItem(n);

$('#photos-icon').innerHTML = icon.camera();
$('#category').innerHTML = CONFIG.categories.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
{
  const [from, to] = CONFIG.sizeRange;
  const sizes = Array.from({ length: to - from + 1 }, (_, i) => from + i);
  $('#sizes').innerHTML = `<legend>Pointures disponibles</legend>${sizes
    .map((s) => `<label class="notch"><input type="checkbox" name="size" value="${s}"><span>${s}</span></label>`)
    .join('')}`;
}

fld('priceWholesale').addEventListener('input', () => {
  $('#min-field').hidden = !fld('priceWholesale').value;
});

function renderPreviews() {
  previewsEl.innerHTML = photos
    .map((p, i) => `<div class="preview"><img src="${esc(p.previewUrl)}" alt="Photo ${i + 1}">${i === 0 ? '<b>Principale</b>' : ''}<button type="button" data-remove="${p.id}" aria-label="Retirer la photo ${i + 1}">${icon.close()}</button></div>`)
    .join('');
}

$('#photos').addEventListener('change', (e) => {
  setError(addError, '');
  for (const file of e.target.files) {
    if (!file.type.startsWith('image/')) continue;
    if (photos.length >= MAX_PHOTOS) {
      setError(addError, `Vous pouvez ajouter ${MAX_PHOTOS} photos au maximum.`);
      break;
    }
    photos.push({ id: ++photoSeq, file, previewUrl: URL.createObjectURL(file) });
  }
  e.target.value = '';
  renderPreviews();
});

previewsEl.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-remove]');
  if (!btn || busy) return;
  const i = photos.findIndex((p) => String(p.id) === btn.dataset.remove);
  if (i >= 0) {
    URL.revokeObjectURL(photos[i].previewUrl);
    photos.splice(i, 1);
    renderPreviews();
  }
});

/** Réduit la photo (1400 px, WebP) : l'envoi est plus rapide et le forfait internet est ménagé. */
async function compress(file, max = 1400) {
  let source;
  try {
    source = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    source = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new ApiError(0, `La photo « ${file.name} » ne peut pas être lue. Choisissez une autre photo.`));
      el.src = URL.createObjectURL(file);
    });
  }
  const w0 = source.width || source.naturalWidth;
  const h0 = source.height || source.naturalHeight;
  const scale = Math.min(1, max / Math.max(w0, h0));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(w0 * scale);
  canvas.height = Math.round(h0 * scale);
  canvas.getContext('2d').drawImage(source, 0, 0, canvas.width, canvas.height);
  const toBlob = (type, q) => new Promise((r) => canvas.toBlob(r, type, q));
  let blob = await toBlob('image/webp', 0.82);
  let ext = 'webp';
  if (!blob || blob.type !== 'image/webp') { blob = await toBlob('image/jpeg', 0.85); ext = 'jpg'; }
  if (!blob) throw new ApiError(0, 'La photo ne peut pas être préparée. Essayez-en une autre.');
  const base = file.name.replace(/\.[^.]+$/, '').replace(/[^\w-]+/g, '-').slice(0, 40) || 'chaussure';
  return { blob, name: `${base}.${ext}` };
}

async function uploadPhoto(blob, name) {
  const a = await api('/api/admin/imagekit-auth');
  const fd = new FormData();
  fd.append('file', blob, name);
  fd.append('fileName', name);
  fd.append('publicKey', a.publicKey);
  fd.append('signature', a.signature);
  fd.append('expire', a.expire);
  fd.append('token', a.token);
  fd.append('folder', a.folder);
  fd.append('useUniqueFileName', 'true');
  let res;
  try {
    res = await fetch(a.uploadUrl, { method: 'POST', body: fd });
  } catch {
    throw new ApiError(0, 'Pas de connexion pendant l\'envoi des photos. Réessayez : les photos déjà envoyées sont conservées.');
  }
  if (!res.ok) throw new ApiError(res.status, "L'envoi d'une photo a échoué. Réessayez dans un instant.");
  const j = await res.json();
  return { url: j.url, fileId: j.fileId };
}

function collect() {
  const gros = fld('priceWholesale').value.trim();
  return {
    name: fld('name').value.trim(),
    category: fld('category').value,
    description: fld('description').value.trim(),
    priceRetail: Number(fld('priceRetail').value),
    priceWholesale: gros ? Number(gros) : null,
    wholesaleMin: gros ? Number(fld('wholesaleMin').value) : null,
    sizes: [...addForm.querySelectorAll('input[name="size"]:checked')].map((i) => Number(i.value)),
    colors: fld('colors').value.split(',').map((c) => c.trim()).filter(Boolean),
  };
}

function check(d) {
  if (!photos.length) return ['Ajoutez au moins une photo.', $('#photos')];
  if (d.name.length < 2) return ['Écrivez le nom de la chaussure.', fld('name')];
  if (!Number.isInteger(d.priceRetail) || d.priceRetail < 1) return ['Indiquez le prix au détail, en chiffres, sans virgule.', fld('priceRetail')];
  if (d.priceWholesale !== null) {
    if (!Number.isInteger(d.priceWholesale) || d.priceWholesale < 1) return ['Le prix de gros doit être un nombre entier, sans virgule.', fld('priceWholesale')];
    if (d.priceWholesale > d.priceRetail) return ['Le prix de gros ne peut pas dépasser le prix au détail.', fld('priceWholesale')];
    if (!Number.isInteger(d.wholesaleMin) || d.wholesaleMin < 1) return ['Indiquez le minimum de paires pour le prix de gros.', fld('wholesaleMin')];
  }
  return null;
}

function setBusy(on, progress = 0) {
  busy = on;
  publishBtn.disabled = on;
  publishBtn.textContent = on ? 'Publication en cours…' : PUBLISH_LABEL;
  progressEl.hidden = !on;
  progressEl.firstElementChild.style.width = `${Math.round(progress * 100)}%`;
}

addForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (busy) return;
  setError(addError, '');
  const data = collect();
  const problem = check(data);
  if (problem) {
    setError(addError, problem[0]);
    problem[1].focus();
    return;
  }
  const total = photos.length + 1;
  setBusy(true, 0);
  try {
    let done = 0;
    for (const p of photos) {
      if (!p.uploaded) {
        const { blob, name } = await compress(p.file);
        p.uploaded = await uploadPhoto(blob, name);
      }
      setBusy(true, ++done / total);
    }
    await api('/api/admin/products', { method: 'POST', body: { ...data, images: photos.map((p) => p.uploaded) } });
    toast('Chaussure publiée');
    photos.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    photos = [];
    addForm.reset();
    $('#min-field').hidden = true;
    renderPreviews();
    await loadList();
  } catch (err) {
    setError(addError, err.message);
  } finally {
    setBusy(false);
  }
});

// ---------- Liste et suppression ----------
const listEl = $('#list');
const countEl = $('#list-count');
let products = [];

const rowHTML = (p) => `<article class="row">
  <div class="row__thumb"><img src="${esc(img(p.images[0], 160))}" alt="" width="72" height="72" loading="lazy"></div>
  <div>
    <p class="row__name">${esc(p.name)}</p>
    <p class="row__meta">${esc(p.category)}</p>
    <p class="row__meta">Détail ${num(p.priceRetail)} FCFA${p.priceWholesale ? `, gros ${num(p.priceWholesale)} FCFA` : ''}</p>
    <p class="row__meta">Publiée le ${new Date(p.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
  </div>
  <div class="row__act"><button type="button" class="btn btn--ghost btn--sm" data-del="${esc(p.id)}">Supprimer</button></div>
</article>`;

function renderList() {
  countEl.textContent = products.length ? `${products.length} chaussure${products.length > 1 ? 's' : ''} sur le site` : '';
  listEl.innerHTML = products.length
    ? products.map(rowHTML).join('')
    : '<div class="state"><h3>Aucune chaussure pour le moment</h3><p class="muted">Ajoutez votre première paire avec le formulaire.</p></div>';
}

async function loadList() {
  try {
    products = (await api('/api/admin/products')).products;
    renderList();
  } catch (err) {
    if (err.status === 401) return;
    listEl.innerHTML = `<div class="state state--error" role="alert"><h3>La liste ne se charge pas</h3><p>${esc(err.message)}</p><button type="button" class="btn btn--primary" data-retry>Réessayer</button></div>`;
  }
}

function confirmDelete(p) {
  return new Promise((resolve) => {
    const d = $('#confirm');
    $('#confirm-text').textContent = `« ${p.name} » disparaît du site. Cette action est définitive.`;
    d.returnValue = '';
    d.addEventListener('close', () => resolve(d.returnValue === 'ok'), { once: true });
    d.showModal();
  });
}

listEl.addEventListener('click', async (e) => {
  if (e.target.closest('[data-retry]')) return loadList();
  const btn = e.target.closest('[data-del]');
  if (!btn) return;
  const p = products.find((x) => String(x.id) === btn.dataset.del);
  if (!p || !(await confirmDelete(p))) return;
  btn.disabled = true;
  btn.textContent = 'Suppression…';
  try {
    await api(`/api/admin/products?id=${encodeURIComponent(p.id)}`, { method: 'DELETE' });
    products = products.filter((x) => x.id !== p.id);
    renderList();
    toast('Chaussure supprimée');
  } catch (err) {
    btn.disabled = false;
    btn.textContent = 'Supprimer';
    if (err.status === 404) { products = products.filter((x) => x.id !== p.id); renderList(); }
    toast(err.message, true);
  }
});

// ---------- Démarrage ----------
if (session.get()) startApp();
else showLogin();
