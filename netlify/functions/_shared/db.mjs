// Accès à la base Neon. Toutes les requêtes SQL du site sont ici.
import { neon } from '@neondatabase/serverless';
import { HttpError } from './http.mjs';

let sql;
function db() {
  if (!sql) {
    const url = process.env.DATABASE_URL || process.env.NETLIFY_DATABASE_URL;
    if (!url) {
      console.error('[zidane-shop] Variable d\'environnement manquante : DATABASE_URL');
      throw new HttpError(500, "Le serveur n'est pas encore configuré. Contactez le développeur du site.");
    }
    sql = neon(url);
  }
  return sql;
}

const iso = (d) => (d instanceof Date ? d.toISOString() : new Date(d).toISOString());

/** Format envoyé au site : les identifiants de fichiers ImageKit restent côté serveur. */
const toProduct = (r) => ({
  id: r.id,
  name: r.name,
  category: r.category,
  description: r.description,
  priceRetail: r.price_retail,
  priceWholesale: r.price_wholesale,
  wholesaleMin: r.wholesale_min,
  sizes: r.sizes,
  colors: r.colors,
  images: r.images.map((i) => i.url),
  createdAt: iso(r.created_at),
});

export async function listProducts() {
  const rows = await db()`select * from products order by created_at desc, id desc limit 500`;
  return rows.map(toProduct);
}

export async function insertProduct(p) {
  const rows = await db()`
    insert into products (name, category, description, price_retail, price_wholesale, wholesale_min, sizes, colors, images)
    values (${p.name}, ${p.category}, ${p.description}, ${p.priceRetail}, ${p.priceWholesale}, ${p.wholesaleMin},
            ${JSON.stringify(p.sizes)}::jsonb, ${JSON.stringify(p.colors)}::jsonb, ${JSON.stringify(p.images)}::jsonb)
    returning *`;
  return toProduct(rows[0]);
}

/** Supprime la chaussure et renvoie ses photos (pour les retirer d'ImageKit). */
export async function deleteProduct(id) {
  const rows = await db()`delete from products where id = ${id} returning images`;
  return rows.length ? rows[0].images : null;
}
