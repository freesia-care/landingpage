import test, { beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { getConsultationConfig } from '../app/consultation-config.ts';
import { POST } from '../app/api/consultation/route.ts';

const keys = ['CONSULTATION_STORAGE', 'NODE_ENV', 'PREOPEN_DATABASE_URL', 'PREOPEN_ADMIN_PASSWORD', 'SITE_URL', 'CONSULTATION_ENABLED', 'CONSULTATION_WEBHOOK_URL', 'CONSULTATION_WEBHOOK_TOKEN', 'CONSULTATION_CONTROLLER', 'CONSULTATION_RETENTION', 'CONSULTATION_CONSENT_VERSION', 'CONSULTATION_ORIGIN'];
const originalEnv = Object.fromEntries(keys.map(k => [k, process.env[k]]));
const originalFetch = globalThis.fetch;
const originalNow = Date.now;
let clock = Date.now();
let calls: { destination: string; init: RequestInit }[] = [];
const requestId = '312b7b91-975f-4d64-b11d-3d371120aefd';
const details = {
  gender: '여성', birthDate: '1948-02-29', grade: '3등급', diseases: '가상질환 A\n가상질환 B',
  mobility: '스스로 거동', meal: '일부도움', callDate: '2099-01-02', callTime: '09:00', healthConsent: true,
};
const data = { name: '테스트', phone: '01000000000', details, consent: true, consentVersion: 'approved-v1', requestId };
const settings = {
  CONSULTATION_ENABLED: 'true',
  CONSULTATION_WEBHOOK_URL: 'https://receiver.example.com/consultation',
  CONSULTATION_WEBHOOK_TOKEN: 'test-secret',
  CONSULTATION_CONTROLLER: '테스트 운영 주체',
  CONSULTATION_RETENTION: '테스트용 보유 기간',
  CONSULTATION_CONSENT_VERSION: 'approved-v1',
  CONSULTATION_ORIGIN: 'http://localhost:3000',
};
function restoreEnv() {
  for (const key of keys) {
    if (originalEnv[key] === undefined) delete process.env[key];
    else process.env[key] = originalEnv[key];
  }
}
function request(payload: unknown = data, headers: Record<string, string> = {}) {
  return new Request('http://localhost:3000/api/consultation', {
    method: 'POST',
    headers: { origin: settings.CONSULTATION_ORIGIN, 'content-type': 'application/json', ...headers },
    body: JSON.stringify(payload),
  });
}
beforeEach(() => {
  restoreEnv();
  Object.assign(process.env, settings, { CONSULTATION_STORAGE: 'webhook' });
  calls = [];
  clock += 60_001;
  Date.now = () => clock;
  globalThis.fetch = async (destination, init) => {
    calls.push({ destination: String(destination), init: init! });
    return Response.json({ accepted: true, requestId });
  };
});
afterEach(() => { restoreEnv(); globalThis.fetch = originalFetch; Date.now = originalNow; });

test('incomplete settings disable public config and return 503 before reading a body', async () => {
  for (const key of Object.keys(settings).filter(k => k !== 'CONSULTATION_WEBHOOK_TOKEN')) {
    const before = process.env[key];
    delete process.env[key];
    assert.equal(getConsultationConfig().enabled, false, key);
    const unreadable = { get body() { throw new Error('must not read'); } } as unknown as Request;
    assert.equal((await POST(unreadable)).status, 503);
    process.env[key] = before;
  }
  assert.equal(calls.length, 0);
});
test('public config never exposes destination or token', () => {
  assert.deepEqual(getConsultationConfig(), { enabled: true, controller: settings.CONSULTATION_CONTROLLER, retention: settings.CONSULTATION_RETENTION, consentVersion: 'approved-v1' });
});
test('unsafe destinations and non-exact origins cannot enable collection', () => {
  for (const url of ['http://receiver.example.com', 'https://localhost', 'https://127.0.0.1', 'https://[::1]', 'https://api.internal', 'https://user:password@receiver.example.com', 'https://receiver.example.com/#fragment']) {
    process.env.CONSULTATION_WEBHOOK_URL = url;
    assert.equal(getConsultationConfig().enabled, false, url);
  }
  process.env.CONSULTATION_WEBHOOK_URL = settings.CONSULTATION_WEBHOOK_URL;
  for (const origin of ['http://example.com', 'https://example.com/path', 'https://example.com/', 'https://user:password@example.com']) {
    process.env.CONSULTATION_ORIGIN = origin;
    assert.equal(getConsultationConfig().enabled, false, origin);
  }
});
test('rejects cross-origin and unsupported media types without forwarding', async () => {
  assert.equal((await POST(request(data, { origin: 'https://other.example.com' }))).status, 403);
  assert.equal((await POST(request(data, { origin: 'null' }))).status, 403);
  assert.equal((await POST(request(data, { 'content-type': 'text/plain' }))).status, 415);
  assert.equal(calls.length, 0);
});
test('rejects invalid input, missing consent, old consent version and invalid IDs', async () => {
  const invalid = [null, [], {}, { ...data, name: '' }, { ...data, name: 'a'.repeat(41) }, { ...data, name: '테\n스트' }, { ...data, name: '테\u200b스트' }, { ...data, phone: '010;alert(1)' }, { ...data, phone: '123' }, { ...data, consent: false }, { ...data, consent: 'true' }, { ...data, consentVersion: 'old' }, { ...data, requestId: 'invalid' }];
  for (const value of invalid) assert.equal((await POST(request(value))).status, 400, JSON.stringify(value));
  assert.equal(calls.length, 0);
});
test('requires complete care details, a valid birthday, hourly callback and sensitive data consent', async () => {
  assert.equal((await POST(request({ ...data, details: null }))).status, 400);
  for (const invalid of [
    { gender: '' }, { birthDate: '1949-02-29' }, { birthDate: '2999-01-01' }, { birthDate: '1948-13-10' },
    { grade: '유' }, { grade: '6등급' }, { diseases: '  ' }, { diseases: '가'.repeat(1001) },
    { callDate: undefined }, { callDate: '2020-01-01' }, { callDate: '2099-02-29' }, { callDate: '2099-1-1' },
    { mobility: '' }, { meal: '스스로 거동' }, { callTime: '08:00' }, { callTime: '16:30' },
    { callTime: '18:00' }, { healthConsent: false }, { healthConsent: 'true' },
  ]) {
    assert.equal((await POST(request({ ...data, details: { ...details, ...invalid } }))).status, 400);
  }
  assert.equal(calls.length, 0);
  const valid = { ...details, grade: '무', callTime: '17:00', diseases: '가'.repeat(1000) };
  assert.equal((await POST(request({ ...data, details: { ...valid, extra: true } }))).status, 200);
  assert.deepEqual(JSON.parse(calls[0].init.body as string).details, valid);
});
test('rejects malformed JSON and limits actual UTF-8 bytes without Content-Length', async () => {
  const invalid = new Request('http://localhost:3000/api/consultation', { method: 'POST', headers: { origin: settings.CONSULTATION_ORIGIN, 'content-type': 'application/json' }, body: '{' });
  assert.equal((await POST(invalid)).status, 400);
  const large = request({ ...data, padding: '가'.repeat(2000) });
  assert.equal(large.headers.has('content-length'), false);
  assert.equal((await POST(large)).status, 413);
  assert.equal(calls.length, 0);
});
test('normalizes values, strips unknown fields, and only accepts a matching receipt', async () => {
  const response = await POST(request({ ...data, name: ' 테스트 ', phone: '+82 10-0000-0000', extra: 'not forwarded' }));
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await response.json(), { accepted: true, requestId, message: '상담 요청을 보냈습니다.' });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].destination, settings.CONSULTATION_WEBHOOK_URL);
  const init = calls[0].init;
  assert.equal(init.redirect, 'error');
  assert.ok(init.signal instanceof AbortSignal);
  assert.deepEqual(init.headers, { 'Content-Type': 'application/json', 'Idempotency-Key': requestId, Authorization: 'Bearer test-secret' });
  const forwarded = JSON.parse(init.body as string);
  assert.deepEqual({ ...forwarded, submittedAt: undefined }, { ...data, submittedAt: undefined });
  assert.ok(!Number.isNaN(Date.parse(forwarded.submittedAt)));
});
test('accepts a one-character name and a Korean landline without requiring a token', async () => {
  delete process.env.CONSULTATION_WEBHOOK_TOKEN;
  assert.equal((await POST(request({ ...data, name: '김', phone: '02-000-0000' }))).status, 200);
  assert.equal((calls[0].init.headers as Record<string, string>).Authorization, undefined);
});
test('a 2xx response without explicit acceptance or matching requestId is not a success', async () => {
  for (const receipt of [{}, { accepted: false, requestId }, { accepted: true, requestId: 'wrong' }, { accepted: true }, null]) {
    globalThis.fetch = async () => Response.json(receipt);
    const response = await POST(request());
    assert.equal(response.status, 502);
    assert.notEqual((await response.json()).accepted, true);
  }
});
test('receiver errors and malformed receipts do not expose upstream details', async () => {
  for (const response of [new Response('private receiver detail', { status: 500 }), new Response('not json', { status: 200 })]) {
    globalThis.fetch = async () => response;
    const result = await POST(request());
    assert.equal(result.status, 502);
    assert.ok(!(await result.text()).includes('private receiver detail'));
  }
});
test('network failures and timeout are failures, with no automatic retry', async () => {
  for (const [error, expected] of [[new Error('private network detail'), 502], [new DOMException('timed out', 'TimeoutError'), 504]] as const) {
    let attempts = 0;
    globalThis.fetch = async () => { attempts++; throw error; };
    const response = await POST(request());
    assert.equal(response.status, expected);
    assert.equal(attempts, 1);
    assert.notEqual((await response.json()).accepted, true);
  }
});
test('process-wide rate limit rejects excess requests and resets after its window', async () => {
  for (let i = 0; i < 30; i++) assert.equal((await POST(request())).status, 200);
  assert.equal((await POST(request())).status, 429);
  assert.equal(calls.length, 30);
  clock += 60_001;
  assert.equal((await POST(request())).status, 200);
});

test('accepts only upcoming callback hours in Korea', async () => {
  clock = Date.parse('2099-01-02T07:30:00Z');
  try {
    assert.equal((await POST(request({ ...data, details: { ...details, callTime: '16:00' } }))).status, 400);
    assert.equal((await POST(request({ ...data, details: { ...details, callTime: '17:00' } }))).status, 200);
  } finally {
    clock = originalNow();
  }
});

test('production PostgreSQL requires explicit activation, consent settings and matching host', async () => {
  Object.assign(process.env, {
    NODE_ENV: 'production', SITE_URL: 'https://example.test', CONSULTATION_STORAGE: 'postgres',
    PREOPEN_DATABASE_URL: 'postgresql://unused', PREOPEN_ADMIN_PASSWORD: crypto.randomUUID(),
  });
  delete process.env.CONSULTATION_WEBHOOK_URL;
  assert.equal(getConsultationConfig().enabled, true);
  for (const key of ['CONSULTATION_ENABLED','CONSULTATION_CONTROLLER','CONSULTATION_RETENTION',
    'CONSULTATION_CONSENT_VERSION','CONSULTATION_STORAGE','PREOPEN_DATABASE_URL','PREOPEN_ADMIN_PASSWORD']) {
    const saved = process.env[key]!;
    delete process.env[key];
    assert.equal(getConsultationConfig().enabled, false, key);
    process.env[key] = saved;
  }
  assert.equal((await POST(request(data, {origin:'https://example.test',host:'unrelated.test'}))).status, 403);
});

test('local PostgreSQL stores the requested callback once and rejects a changed retry', {
  skip: !process.env.PREOPEN_TEST_DATABASE_URL && 'PREOPEN_TEST_DATABASE_URL is not set',
}, async () => {
  const { Pool } = await import('pg');
  for (const key of Object.keys(settings)) delete process.env[key];
  delete process.env.CONSULTATION_STORAGE;
  Object.assign(process.env, {
    NODE_ENV: 'development', PREOPEN_DATABASE_URL: process.env.PREOPEN_TEST_DATABASE_URL,
    PREOPEN_ADMIN_PASSWORD: crypto.randomUUID(),
  });
  const config = getConsultationConfig();
  assert.equal(config.enabled, true);
  const pool = new Pool({connectionString:process.env.PREOPEN_TEST_DATABASE_URL});
  const client = await pool.connect();
  const runtime = globalThis as typeof globalThis & { openingPool?: unknown; openingReady?: unknown };
  try {
    await client.query('BEGIN');
    const schema = 'consult_test_' + crypto.randomUUID().replaceAll('-', '');
    await client.query('CREATE SCHEMA ' + schema);
    await client.query('SET LOCAL search_path TO ' + schema);
    runtime.openingPool = client;
    const submit = (callTime: string) => POST(request({
      ...data, consentVersion:config.consentVersion, details:{ ...details, callTime },
    }, {origin:'http://127.0.0.1:3001', host:'127.0.0.1:3001'}));
    assert.equal((await submit('09:00')).status, 200);
    assert.equal((await submit('09:00')).status, 200);
    assert.equal((await submit('10:00')).status, 409);
    const { rows } = await client.query('SELECT details, completed FROM opening_consultations');
    assert.deepEqual(rows, [{details, completed:false}]);
    assert.equal(calls.length, 0);
  } finally {
    delete runtime.openingPool;
    delete runtime.openingReady;
    await client.query('ROLLBACK');
    client.release();
    await pool.end();
  }
});
