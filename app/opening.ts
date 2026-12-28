import { Pool } from 'pg';
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export const cookieName = 'freesia_opening_session';
export const lifetime = 8 * 3600;

export function settings() {
  const local = process.env.NODE_ENV !== 'production';
  const origin = process.env.SITE_URL || '';
  const controller = process.env.PREOPEN_CONTROLLER?.trim() || (local ? '프리지아 요양원 (로컬 테스트)' : '');
  const retention = process.env.PREOPEN_RETENTION?.trim() || (local ? '테스트 종료 시까지' : '');
  const version = process.env.PREOPEN_CONSENT_VERSION?.trim() || (local ? 'local-v1' : '');
  const admin = !!process.env.PREOPEN_DATABASE_URL && (process.env.PREOPEN_ADMIN_PASSWORD?.length || 0) >= (process.env.NODE_ENV === 'development' ? 7 : 16) &&
    (local || /^https:\/\/[\w.-]+(:\d+)?$/.test(origin));
  const enabled = admin && !!controller && !!retention && /^[\w.-]{1,50}$/.test(version) &&
    (local || process.env.PREOPEN_ENABLED === 'true');
  return { local, admin, enabled, controller, retention, version };
}

export function allowedOrigin(req: Request) {
  const origin = req.headers.get('origin');
  if (!origin || origin.split('://')[1] !== req.headers.get('host')) return false;
  return settings().local ? /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin) : origin === process.env.SITE_URL;
}

export async function readForm(req: Request) {
  if (!req.body || !/^application\/x-www-form-urlencoded(?:;|$)/i.test(req.headers.get('content-type') || '')) return null;
  const reader = req.body.getReader();
  let body = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) return new URLSearchParams(body);
    if (value.length + body.length > 4096) {
      await reader.cancel();
      return null;
    }
    body += Buffer.from(value).toString('latin1');
  }
}

const schema = `
  SELECT pg_advisory_xact_lock(172034193);
  CREATE TABLE IF NOT EXISTS opening_contacts (
    id uuid PRIMARY KEY, phone text UNIQUE NOT NULL CHECK (phone ~ '^010[0-9]{8}$'),
    consent_version varchar(50) NOT NULL, consent_at timestamptz NOT NULL DEFAULT now(),
    sent_at timestamptz
  );
  CREATE TABLE IF NOT EXISTS opening_consultations (
    id uuid PRIMARY KEY, name text NOT NULL, phone text NOT NULL, details jsonb NOT NULL,
    consent_version text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
    completed boolean NOT NULL DEFAULT false
  );
  CREATE TABLE IF NOT EXISTS opening_sessions (digest text PRIMARY KEY, expires timestamptz NOT NULL);
  CREATE TABLE IF NOT EXISTS opening_limits (name text PRIMARY KEY, bucket bigint NOT NULL, attempts int NOT NULL);
`;
const runtime = globalThis as typeof globalThis & { openingPool?: Pool; openingReady?: Promise<unknown> };
export async function database() {
  if (!process.env.PREOPEN_DATABASE_URL) throw new Error('Missing preopening database configuration');
  const pool = runtime.openingPool ??= new Pool({
    connectionString: process.env.PREOPEN_DATABASE_URL, max: 4, connectionTimeoutMillis: 4000,
    allowExitOnIdle: true,
  });
  runtime.openingReady ??= pool.query(schema).catch(error => {
    runtime.openingReady = undefined;
    throw error;
  });
  await runtime.openingReady;
  return pool;
}

async function limited(name: string, seconds: number, max: number) {
  const db = await database();
  const { rows } = await db.query(`INSERT INTO opening_limits VALUES($1,$2,1)
    ON CONFLICT (name) DO UPDATE SET bucket=excluded.bucket,
      attempts=CASE WHEN excluded.bucket=opening_limits.bucket THEN opening_limits.attempts+1 ELSE 1 END
    RETURNING attempts`, [name, Math.floor(Date.now() / (1000*seconds))]);
  return rows[0].attempts > max;
}

export async function subscribe(form: URLSearchParams) {
  const config = settings();
  if (!config.enabled) return 503;
  const phone = (form.get('phone') || '').trim().replace(/[ -]/g, '').replace(/^\+82/, '0');
  if (!/^010\d{8}$/.test(phone) || form.get('consent') !== 'yes' || form.get('version') !== config.version) return 400;
  if (await limited('subscribe', 60, 60)) return 429;
  const db = await database();
  await db.query('INSERT INTO opening_contacts(id,phone,consent_version) VALUES(gen_random_uuid(),$1,$2) ON CONFLICT (phone) DO NOTHING', [phone,config.version]);
  return 200;
}

function digest(token: string) {
  return createHmac('sha256', process.env.PREOPEN_ADMIN_PASSWORD!).update(token).digest('hex');
}

function previewActive() {
  return process.env.PREOPEN_ENABLED === 'false' && !settings().enabled &&
    !!process.env.PREOPEN_PREVIEW_PASSWORD &&
    Date.now() < Date.parse(process.env.PREOPEN_PREVIEW_UNTIL || '');
}

export async function login(password: string) {
  if (!settings().admin || await limited('login', 600, 12)) return null;
  const hash = (value: string) => createHash('sha256').update(value).digest();
  const preview = !timingSafeEqual(hash(password), hash(process.env.PREOPEN_ADMIN_PASSWORD!));
  if (preview && (!previewActive() ||
    !timingSafeEqual(hash(password), hash(process.env.PREOPEN_PREVIEW_PASSWORD!)))) return null;
  const db = await database();
  if (preview && (await db.query('SELECT 1 FROM opening_contacts UNION ALL SELECT 1 FROM opening_consultations LIMIT 1')).rowCount) return null;
  // Include the role in the signed digest. A preview cookie cannot become an admin cookie.
  const token = (preview ? 'preview.' : '') + randomBytes(32).toString('hex');
  await db.query('DELETE FROM opening_sessions WHERE expires<=now()');
  await db.query(
    `WITH reset_attempts AS (
       UPDATE opening_limits SET attempts=0 WHERE name='login' AND NOT $3::boolean
     )
     INSERT INTO opening_sessions VALUES($1, $2)`,
    [digest(token), new Date(Date.now() + lifetime*1000), preview],
  );
  return token;
}

export async function authorized(token?: string) {
  if (!settings().admin || !token || !/^[a-f0-9]{64}$/.test(token)) return false;
  const db = await database();
  return (await db.query('SELECT 1 FROM opening_sessions WHERE digest=$1 AND expires>now()', [digest(token)])).rowCount === 1;
}

export async function previewAuthorized(token?: string) {
  if (!settings().admin || !previewActive() || !token || !/^preview\.[a-f0-9]{64}$/.test(token)) return false;
  const db = await database();
  return (await db.query(`SELECT 1 FROM opening_sessions WHERE digest=$1 AND expires>now()
    AND NOT EXISTS (SELECT 1 FROM opening_contacts) AND NOT EXISTS (SELECT 1 FROM opening_consultations)`, [digest(token)])).rowCount === 1;
}

export async function logout(token: string) {
  const db = await database();
  await db.query('DELETE FROM opening_sessions WHERE digest=$1', [digest(token)]);
}

export type Contact = { id:string; phone:string; version:string; registered:string; sent:string|null };
export async function contacts() {
  const db = await database();
  const result = await db.query<Contact>(`SELECT id, phone, consent_version AS version,
    to_char(consent_at AT TIME ZONE 'Asia/Seoul','YYYY-MM-DD HH24:MI:SS') AS registered,
    to_char(sent_at AT TIME ZONE 'Asia/Seoul','YYYY-MM-DD HH24:MI:SS') AS sent
    FROM opening_contacts ORDER BY consent_at DESC`);
  return result.rows;
}

export async function changeContact(action:string, id:string, confirmed:boolean) {
  if (!/^[a-f0-9-]{36}$/.test(id)) return false;
  const db = await database();
  if (action === 'withdraw' && confirmed) {
    return (await db.query('DELETE FROM opening_contacts WHERE id=$1', [id])).rowCount === 1;
  }
  if (action !== 'mark' && action !== 'undo') return false;
  const sql = action === 'mark' ? 'SET sent_at=now() WHERE id=$1 AND sent_at IS NULL' : 'SET sent_at=NULL WHERE id=$1 AND sent_at IS NOT NULL';
  return (await db.query('UPDATE opening_contacts ' + sql, [id])).rowCount === 1;
}

export function exportPending(rows: Contact[]) {
  const data = rows.filter(row => !row.sent).map(row => [
    row.phone.replace(/^(010)(\d{4})(\d{4})$/, '$1-$2-$3'), row.registered, row.version,
  ].map(value => '"' + value.replace(/^[=+@-]/, "'$&").replaceAll('"','""') + '"').join(','));
  return '\uFEFF휴대폰 번호,동의 일시 (한국 시간),동의 버전\r\n' + data.join('\r\n');
}
