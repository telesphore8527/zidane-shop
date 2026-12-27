// Réglages du site : seul fichier à modifier pour changer les coordonnées ou les catégories.
export const PLACEHOLDER_WHATSAPP = '237600000000';

export const CONFIG = {
  shop: {
    name: 'Zidane Shop',
    // À REMPLACER : numéro WhatsApp de la boutique, format international sans "+" ni espaces.
    whatsapp: '237654202841',
    // À REMPLACER : numéro affiché et numéro d'appel.
    phoneDisplay: '+237654202841',
    phoneTel: '+237654202841',
    // Facultatif : laissez vide ('') pour masquer la ligne sur la page Contact.
    address: '',
    hours: '',
    deliveryNote: 'La livraison à domicile est possible. Indiquez votre quartier dans le message : nous confirmons le prix et le délai avec vous.',
    tagline: 'Chaussures au détail et en gros, avec livraison à domicile.',
  },

  // Catégories proposées dans le catalogue et dans l'espace privé (l'ordre est celui de l'affichage).
  categories: ['Baskets', 'Classiques', 'Sandales', 'Enfants'],
  // Illustration affichée sur l'accueil pour chaque catégorie.
  categoryArt: {
    Baskets: '/img/samples/baskets-blanc.svg',
    Classiques: '/img/samples/classique-marron.svg',
    Sandales: '/img/samples/sandale-vert.svg',
    Enfants: '/img/samples/enfant-bleu.svg',
  },

  // Pointures proposées dans l'espace privé.
  sizeRange: [24, 47],
  // Nombre de jours pendant lesquels une chaussure porte l'étiquette « Nouveau ».
  newDays: 30,

  // Crédit en bas de page. Mettre '' pour le retirer.
  credit: 'Site réalisé par Telesphore Kuedjeu',
};
