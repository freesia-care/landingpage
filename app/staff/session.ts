import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { db } from '../cms';

export const sessionCookie = 'freesia_staff_session';
export const sessionSeconds = 8 * 60 * 60;
export const staffEnabled = () => (process.env.FREESIA_STAFF_PASSWORD?.length ?? 0) >= 16;
function sessionHash(token: string) {
  return createHmac('sha256',process.env.FREESIA_STAFF_PASSWORD || '').update(token).digest('hex');
}
export function isStaff(token: string | undefined) {
  if (!staffEnabled() || !token || !/^[a-f0-9]{64}$/.test(token)) return false;
  return Boolean(db().prepare('SELECT 1 FROM sessions WHERE token=? AND expires>?').get(sessionHash(token),Date.now()));
}
export function logIn(password: string): string | null {
  if (!staffEnabled()) return null;
  const now = Date.now();
  const bucket = Math.floor(now / 600000);
  const attempts = db().prepare('INSERT INTO login_limits VALUES(?,1) ON CONFLICT(bucket) DO UPDATE SET attempts=attempts+1 RETURNING attempts').get(bucket);
  if (Number(attempts?.attempts) > 15) return null;
  const digest = (v: string) => createHash('sha256').update(v).digest();
  if (!timingSafeEqual(digest(password),digest(process.env.FREESIA_STAFF_PASSWORD!))) return null;
  db().prepare('DELETE FROM login_limits WHERE bucket<=?').run(bucket);
  db().prepare('DELETE FROM sessions WHERE expires<=?').run(now);
  const token = randomBytes(32).toString('hex');
  db().prepare('INSERT INTO sessions VALUES(?,?)').run(sessionHash(token),now+sessionSeconds*1000);
  return token;
}
export function logOut(token: string) {
  db().prepare('DELETE FROM sessions WHERE token=?').run(sessionHash(token));
}
