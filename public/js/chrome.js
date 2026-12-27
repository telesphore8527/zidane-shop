// En-tête et pied de page, écrits une seule fois pour toutes les pages.
import { CONFIG } from './config.js';
import { esc, waLink } from './lib.js';
import { icon } from './icons.js';

const NAV = [
  ['home', '/', 'Accueil'],
  ['catalogue', '/catalogue.html', 'Catalogue'],
  ['contact', '/contact.html', 'Contact'],
];

export function mountChrome(page) {
  const s = CONFIG.shop;

  const header = document.getElementById('site-header');
  header.className = 'site-header';
  header.innerHTML = `<div class="wrap site-header__bar">
    <a class="brand" href="/" aria-label="${esc(s.name)}, accueil"><span class="brand__hole" aria-hidden="true"></span>${esc(s.name)}</a>
    <nav class="nav" aria-label="Navigation principale">${NAV.map(
      ([key, href, label]) => `<a href="${href}"${key === page ? ' aria-current="page"' : ''}>${label}</a>`,
    ).join('')}</nav>
    <a class="btn btn--wa btn--sm" href="${waLink()}" target="_blank" rel="noopener">${icon.chat()}<span>WhatsApp</span></a>
  </div>`;

  const footer = document.getElementById('site-footer');
  footer.className = 'site-footer on-dark';
  footer.innerHTML = `<div class="wrap">
    <div class="footer__grid">
      <div>
        <a class="brand" href="/"><span class="brand__hole" aria-hidden="true"></span>${esc(s.name)}</a>
        <p class="footer__tag">${esc(s.tagline)}</p>
      </div>
      <nav aria-label="Pages du site">
        <h2>Pages</h2>
        <ul>${NAV.map(([, href, label]) => `<li><a href="${href}">${label}</a></li>`).join('')}</ul>
      </nav>
      <div>
        <h2>Nous joindre</h2>
        <ul>
          <li><a href="${waLink()}" target="_blank" rel="noopener">WhatsApp</a></li>
          <li><a href="tel:${esc(s.phoneTel)}">${esc(s.phoneDisplay)}</a></li>
          ${s.address ? `<li>${esc(s.address)}</li>` : ''}
          ${s.hours ? `<li>${esc(s.hours)}</li>` : ''}
        </ul>
      </div>
    </div>
    <p class="footer__legal"><span>© ${new Date().getFullYear()} ${esc(s.name)}</span>${CONFIG.credit ? `<span>${esc(CONFIG.credit)}</span>` : ''}</p>
  </div>`;

  // Tout lien marqué data-wa ouvre WhatsApp avec le numéro de config.js.
  document.querySelectorAll('[data-wa]').forEach((a) => {
    a.href = waLink();
    a.target = '_blank';
    a.rel = 'noopener';
  });
}
