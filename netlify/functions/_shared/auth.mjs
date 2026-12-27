// Connexion de l'espace privé : mot de passe unique + jeton signé (HMAC), sans dépendance.
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { HttpError, env } from './http.mjs';

export const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 3; // 3 jours

const b64 = (s) => Buffer.from(s).toString('base64url');
const sign = (payload, secret) => createHmac('sha256', secret).update(payload).digest('base64url');
const sha = (s) => createHash('sha256').update(String(s)).digest();

export function passwordMatches(candidate) {
  const expected = env('ADMIN_PASSWORD');
  return timingSafeEqual(sha(candidate), sha(expected));
}

export function createToken(now = Date.now()) {
  const exp = Math.floor(now / 1000) + TOKEN_TTL_SECONDS;
  const payload = b64(JSON.stringify({ exp }));
  return { token: `${payload}.${sign(payload, env('AUTH_SECRET'))}`, exp };
}

export function verifyToken(token, now = Date.now()) {
  if (typeof token !== 'string') return false;
  const [payload, sig, extra] = token.split('.');
  if (!payload || !sig || extra !== undefined) return false;
  const expected = sign(payload, env('AUTH_SECRET'));
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  try {
    const { exp } = JSON.parse(Buffer.from(payload, 'base64url').toString());
    return Number.isFinite(exp) && exp > Math.floor(now / 1000);
  } catch {
    return false;
  }
}

export function requireAdmin(req) {
  const header = req.headers.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!verifyToken(token)) throw new HttpError(401, 'Votre session a expiré. Reconnectez-vous.');
}

// Limite les essais de mot de passe (par instance de fonction : freine les tentatives en série).
const attempts = new Map();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_FAILS = 5;

export function checkRateLimit(key, now = Date.now()) {
  const rec = attempts.get(key);
  if (rec && now - rec.first > WINDOW_MS) attempts.delete(key);
  const cur = attempts.get(key);
  if (cur && cur.count >= MAX_FAILS) throw new HttpError(429, 'Trop d\'essais. Patientez quelques minutes avant de réessayer.');
}
export function recordFailure(key, now = Date.now()) {
  const cur = attempts.get(key);
  if (!cur) attempts.set(key, { count: 1, first: now });
  else cur.count += 1;
}
export const clearFailures = (key) => attempts.delete(key);
