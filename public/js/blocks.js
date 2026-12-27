// Blocs réutilisés sur plusieurs pages.
import { waLink } from './lib.js';

export const stepsHTML = () => `<ol class="steps">
  <li><h3>Choisissez une paire</h3><p>Parcourez le catalogue par catégorie et ouvrez la fiche de la chaussure qui vous plaît.</p></li>
  <li><h3>Envoyez le message</h3><p>Indiquez détail ou gros, la pointure et la livraison. Le message WhatsApp est déjà rempli.</p></li>
  <li><h3>Recevez votre commande</h3><p>Nous confirmons la disponibilité et le total avec vous, puis nous livrons à domicile si vous l'avez demandé.</p></li>
</ol>`;

export const emptyHTML = (title = 'Les premières paires arrivent bientôt', text = 'Écrivez-nous sur WhatsApp pour connaître les modèles disponibles.', reset = false) => `<div class="state">
  <h3>${title}</h3>
  <p class="muted">${text}</p>
  <div class="state__actions">
    ${reset ? '<button type="button" class="btn btn--primary" data-reset>Voir toutes les chaussures</button>' : ''}
    <a class="btn btn--wa" href="${waLink()}" target="_blank" rel="noopener">Écrire sur WhatsApp</a>
  </div>
</div>`;

export const errorHTML = () => `<div class="state state--error" role="alert">
  <h3>Le catalogue ne s'affiche pas</h3>
  <p>Vérifiez votre connexion internet, puis réessayez.</p>
  <div class="state__actions">
    <button type="button" class="btn btn--primary" data-retry>Réessayer</button>
    <a class="btn btn--ghost" href="${waLink()}" target="_blank" rel="noopener">Écrire sur WhatsApp</a>
  </div>
</div>`;
