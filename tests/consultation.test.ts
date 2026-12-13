import test, { beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { getConsultationConfig } from '../app/consultation-config.ts';
import { POST } from '../app/api/consultation/route.ts';

const keys = ['CONSULTATION_ENABLED', 'CONSULTATION_WEBHOOK_URL', 'CONSULTATION_WEBHOOK_TOKEN', 'CONSULTATION_CONTROLLER', 'CONSULTATION_RETENTION', 'CONSULTATION_CONSENT_VERSION', 'CONSULTATION_ORIGIN'];
const originalEnv = Object.fromEntries(keys.map(k => [k, process.env[k]]));
const originalFetch = globalThis.fetch;
const originalNow = Date.now;
let clock = Date.now();
let calls: { destination: string; init: RequestInit }[] = [];
const requestId = '312b7b91-975f-4d64-b11d-3d371120aefd';
const data = { name: '테스트', phone: '01000000000', consent: true, consentVersion: 'approved-v1', requestId };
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
  Object.assign(process.env, settings);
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
