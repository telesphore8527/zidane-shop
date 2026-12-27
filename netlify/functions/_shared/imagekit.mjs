// ImageKit : signature d'envoi (le navigateur envoie la photo directement) et suppression.
import { createHmac, randomUUID } from 'node:crypto';
import { env } from './http.mjs';

export const UPLOAD_URL = 'https://upload.imagekit.io/api/v1/files/upload';
export const FOLDER = '/zidane-shop';

export function uploadAuth(now = Date.now()) {
  const token = randomUUID();
  const expire = Math.floor(now / 1000) + 30 * 60; // ImageKit exige moins d'une heure
  const signature = createHmac('sha1', env('IMAGEKIT_PRIVATE_KEY')).update(token + expire).digest('hex');
  return {
    token,
    expire,
    signature,
    publicKey: env('IMAGEKIT_PUBLIC_KEY'),
    urlEndpoint: env('IMAGEKIT_URL_ENDPOINT'),
    uploadUrl: UPLOAD_URL,
    folder: FOLDER,
  };
}

/** Une photo n'est acceptée que si elle vient bien de notre espace ImageKit. */
export function isOurImage(url, fileId) {
  const endpoint = env('IMAGEKIT_URL_ENDPOINT').replace(/\/+$/, '');
  return (
    typeof url === 'string' &&
    url.length < 600 &&
    url.startsWith(`${endpoint}/`) &&
    typeof fileId === 'string' &&
    /^[A-Za-z0-9_-]{6,64}$/.test(fileId)
  );
}

/** Supprime une photo d'ImageKit (sans bloquer si ça échoue). */
export async function deleteFile(fileId) {
  if (!fileId || fileId === 'sample') return;
  const auth = Buffer.from(`${env('IMAGEKIT_PRIVATE_KEY')}:`).toString('base64');
  const res = await fetch(`https://api.imagekit.io/v1/files/${encodeURIComponent(fileId)}`, {
    method: 'DELETE',
    headers: { authorization: `Basic ${auth}` },
  });
  if (!res.ok && res.status !== 404) throw new Error(`ImageKit ${res.status}`);
}
