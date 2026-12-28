import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { randomBytes } from 'node:crypto';
import { authorized, changeContact, contacts, exportPending, login, logout, previewAuthorized, settings, subscribe } from '../app/opening.ts';
import { POST } from '../app/api/opening/route.ts';

const local = 'http://127.0.0.1:3001';
const valid = {phone:'010-0000-0000', consent:'yes', version:'test-v1'};
const env = process.env as Record<string,string|undefined>;
env.NODE_ENV = 'test';
env.PREOPEN_ADMIN_PASSWORD = randomBytes(24).toString('hex');
env.PREOPEN_CONSENT_VERSION = 'test-v1';
env.PREOPEN_DATABASE_URL = '';
function post(form = valid, origin = local) {
  return POST(new Request(local+'/api/opening', {
    method:'POST', headers:{origin,host:'127.0.0.1:3001'}, body:new URLSearchParams(form),
  }));
}

test('storage disabled without a database; production also requires explicit consent settings', async () => {
  assert.equal(settings().enabled,false);
  assert.equal((await post()).status,503);
  assert.equal(await authorized(),false);
  env.PREOPEN_DATABASE_URL = 'postgresql://unused';
  env.NODE_ENV='production';
  env.SITE_URL='https://example.test';
  env.PREOPEN_ENABLED='false';
  assert.equal(settings().enabled,false);
  assert.equal((await post()).status,403);
  env.NODE_ENV='test';
});

test('foreign origin, oversize body, invalid number, stale consent and missing permission fail before DB access', async () => {
  env.PREOPEN_DATABASE_URL='postgresql://unused';
  assert.equal((await post(valid,'https://example.test')).status,403);
  for (const changed of [{phone:'010'}, {phone:'a'.repeat(5000)}, {consent:''}, {version:'other'}]) {
    assert.equal((await post({...valid,...changed})).status,400);
  }
});

test('spreadsheet export includes only pending contacts and protects the leading zero', () => {
  const row = {id:'1',phone:'01000000000',registered:'2026-01-01 00:00:00',version:'test-v1',sent:null};
  const csv = exportPending([row, {...row, phone:'01000000001', sent:'2026-01-01 01:00:00'}]);
  assert.match(csv,/^\uFEFF/);
  assert.match(csv,/010-0000-0000/);
  assert.doesNotMatch(csv,/0001/);
});

test('isolated PostgreSQL subscription, consent, sessions, delivery and withdrawal', {
  skip: !env.PREOPEN_TEST_DATABASE_URL && 'PREOPEN_TEST_DATABASE_URL is not set',
}, async () => {
  env.PREOPEN_DATABASE_URL = env.PREOPEN_TEST_DATABASE_URL;
  const { Pool } = createRequire(import.meta.url)('pg');
  const db = new Pool({connectionString:env.PREOPEN_DATABASE_URL,max:1});
  const runtime = globalThis as typeof globalThis & { openingPool?:unknown };
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const schema = 'opening_test_'+randomBytes(8).toString('hex');
    await client.query('CREATE SCHEMA '+schema);
    await client.query('SET LOCAL search_path TO '+schema);
    runtime.openingPool=client;
    assert.equal((await post()).status,200);
    assert.equal(await subscribe(new URLSearchParams({...valid,phone:'+82 10 0000 0000'})),200);
    const rows = await contacts();
    assert.equal(rows.length,1);
    assert.equal(rows[0].version,valid.version);
    assert.equal(rows[0].phone,'01000000000');
    assert.match(rows[0].registered,/^\d{4}-\d\d-\d\d /);
    const attempts = async () => (await client.query("SELECT attempts FROM opening_limits WHERE name='login'")).rows[0].attempts;
    assert.equal(await login('wrong'),null);
    assert.equal(await attempts(),1);
    const token = await login(env.PREOPEN_ADMIN_PASSWORD!);
    assert.ok(token);
    assert.equal(await attempts(),0);
    assert.equal(await authorized(token),true);
    assert.equal(await authorized('a'.repeat(64)),false);
    await logout(token);
    assert.equal(await authorized(token),false);
    const id=rows[0].id;
    assert.equal(await changeContact('mark',id,false),true);
    assert.equal(await changeContact('mark',id,false),false);
    assert.ok((await contacts())[0].sent);
    assert.equal(await changeContact('undo',id,false),true);
    assert.equal(await changeContact('withdraw',id,false),false);
    assert.equal(await changeContact('withdraw',id,true),true);
    assert.deepEqual(await contacts(),[]);

    env.NODE_ENV = 'production';
    env.PREOPEN_ENABLED = 'false';
    env.PREOPEN_PREVIEW_PASSWORD = randomBytes(4).toString('hex');
    const password = env.PREOPEN_PREVIEW_PASSWORD;
    assert.equal(await login(password),null);
    const until = new Date(Date.now()+60000).toISOString();
    env.PREOPEN_PREVIEW_UNTIL = until;
    const preview = await login(password);
    assert.ok(preview);
    assert.equal(await previewAuthorized(preview),true);
    assert.equal(await authorized(preview),false);
    assert.equal(await authorized(preview.slice('preview.'.length)),false);
    env.PREOPEN_PREVIEW_UNTIL = new Date(0).toISOString();
    assert.equal(await previewAuthorized(preview),false);
    assert.equal(await login(password),null);
    env.PREOPEN_PREVIEW_UNTIL = until;
    env.PREOPEN_ENABLED = 'true';
    assert.equal(await previewAuthorized(preview),false);
    assert.equal(await login(password),null);
    env.PREOPEN_ENABLED = 'false';
    await client.query("INSERT INTO opening_contacts(id,phone,consent_version) VALUES(gen_random_uuid(),'01000000000','test')");
    assert.equal(await previewAuthorized(preview),false);
    assert.equal(await login(password),null);
  } finally {
    await client.query('ROLLBACK');
    client.release();
    await db.end();
  }
});
