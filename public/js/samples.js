// Chaussures d'exemple, utilisées seulement pour l'aperçu local (jamais sur le site en ligne).
const S = '/img/samples/';
const DAY = 864e5;

const rows = [
  // nom, catégorie, description, détail, gros, minimum gros, pointures, couleurs, image, jours depuis l'ajout
  ['Basket Aéro blanche', 'Baskets', 'Légère, semelle souple, facile à assortir. Pour tous les jours.', 15000, 12000, 6, [39, 40, 41, 42, 43, 44, 45], ['Blanc et vert'], 'baskets-blanc', 1],
  ['Mocassin cuir marron', 'Classiques', 'Cuir souple, finition soignée. Se porte du bureau aux sorties.', 22000, 18000, 4, [40, 41, 42, 43, 44, 45], ['Marron'], 'classique-marron', 2],
  ['Basket Urban noire', 'Baskets', 'Dessus uni, semelle claire. Résiste bien à la poussière.', 17000, 13500, 6, [39, 40, 41, 42, 43, 44], ['Noir', 'Noir et jaune'], 'baskets-noir', 3],
  ['Sandale Savane verte', 'Sandales', 'Trois brides ajustables, semelle confortable pour la chaleur.', 8000, 6000, 12, [36, 37, 38, 39, 40, 41, 42, 43, 44], ['Vert'], 'sandale-vert', 4],
  ['Basket enfant Éclair bleue', 'Enfants', 'Facile à enfiler, semelle antidérapante.', 10000, 7500, 10, [26, 27, 28, 29, 30, 31, 32, 33, 34, 35], ['Bleu'], 'enfant-bleu', 5],
  ['Basket Soleil jaune', 'Baskets', 'Couleur franche, semelle blanche. Un modèle qui se remarque.', 16000, 12500, 6, [38, 39, 40, 41, 42, 43], ['Jaune'], 'baskets-safran', 6],
  ['Chaussure classique noire', 'Classiques', 'Cuir noir brillant, semelle fine. Pour les grandes occasions.', 25000, 20000, 4, [40, 41, 42, 43, 44], ['Noir'], 'classique-noir', 9],
  ['Basket Brume grise', 'Baskets', 'Gris doux, lacets blancs. Confortable toute la journée.', 14000, 11000, 8, [39, 40, 41, 42, 43, 44, 45], ['Gris'], 'baskets-gris', 14],
  ['Sandale Miel en cuir', 'Sandales', 'Cuir naturel, semelle brune. Le confort des vacances.', 9500, 7500, 12, [36, 37, 38, 39, 40, 41, 42], ['Miel'], 'sandale-miel', 20],
  ['Basket enfant Pousse verte', 'Enfants', 'Vert vif, semelle crème. Légère pour courir à la récréation.', 9000, 7000, 10, [26, 27, 28, 29, 30, 31, 32, 33], ['Vert'], 'enfant-vert', 40],
];

export function demoProducts() {
  const now = Date.now();
  return rows.map(([name, category, description, priceRetail, priceWholesale, wholesaleMin, sizes, colors, img, days], i) => ({
    id: i + 1,
    name,
    category,
    description,
    priceRetail,
    priceWholesale,
    wholesaleMin,
    sizes,
    colors,
    images: [`${S}${img}.svg`],
    createdAt: new Date(now - days * DAY).toISOString(),
  }));
}
