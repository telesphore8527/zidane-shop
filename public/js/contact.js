// Page contact : tout vient de config.js.
import { CONFIG } from './config.js';
import { mountChrome } from './chrome.js';
import { $, esc, waLink } from './lib.js';
import { icon } from './icons.js';
import { stepsHTML } from './blocks.js';

mountChrome('contact');

const s = CONFIG.shop;
const facts = [
  ['Livraison à domicile', s.deliveryNote],
  ['Détail et gros', 'Au détail, vous payez le prix affiché. En gros, le prix baisse à partir du minimum indiqué sur chaque modèle.'],
  s.address && ['Adresse', s.address],
  s.hours && ['Horaires', s.hours],
].filter(Boolean);

$('#main').innerHTML = `
  <section class="wrap page-head">
    <h1>Contact</h1>
    <p class="lead">Une question sur une paire, un prix de gros ou la livraison ? Écrivez-nous, nous répondons sur WhatsApp ou au téléphone.</p>
  </section>
  <section class="wrap section section--flush">
    <div class="contact-grid">
      <div>
        <h2>Parlons de votre commande</h2>
        <div class="contact-actions">
          <a class="btn btn--wa" href="${waLink(`Bonjour ${s.name}, j'ai une question.`)}" target="_blank" rel="noopener">${icon.chat()} Écrire sur WhatsApp</a>
          <a class="btn btn--ghost" href="tel:${esc(s.phoneTel)}">${icon.phone()} Appeler le ${esc(s.phoneDisplay)}</a>
        </div>
        <p class="fine contact-note">Pour commander une paire précise, ouvrez sa fiche dans le <a class="link" href="/catalogue.html">catalogue</a> : le message se remplit tout seul.</p>
      </div>
      <dl class="facts">${facts.map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl>
    </div>
  </section>
  <section class="section section--tint">
    <div class="wrap">
      <div class="section__head"><h2>Comment commander</h2></div>
      ${stepsHTML()}
    </div>
  </section>`;
