import { database, allowedOrigin } from '../../opening.ts';
import { genders, grades, mobilityOptions, mealOptions, availableCallTimes, todayInKorea } from '../../consultation-fields.ts';
import { usesPostgres, getConsultationConfig, getConsultationDestination, getConsultationOrigin } from '../../consultation-config.ts';

export const runtime = 'nodejs';
const MAX_BYTES = 4096;
const WINDOW_MS = 60_000;
const MAX_REQUESTS = 30;
let windowStart = 0;
let requestCount = 0;

function reply(status: number, message: string, extra: Record<string, unknown> = {}) {
  return Response.json({ message, ...extra }, { status, headers: { 'Cache-Control': 'no-store' } });
}

// Process-wide backstop only: it is not a distributed, per-client abuse defense.
function limited() {
  const now = Date.now();
  if (now - windowStart >= WINDOW_MS || now < windowStart) {
    windowStart = now;
    requestCount = 0;
  }
  return ++requestCount > MAX_REQUESTS;
}

async function readBody(request: Request): Promise<string | null> {
  if (!request.body) return '';
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BYTES) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
    const all = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) { all.set(chunk, offset); offset += chunk.byteLength; }
    return new TextDecoder('utf-8', { fatal: true }).decode(all);
  } finally { reader.releaseLock(); }
}

function validated(value: unknown, expectedVersion: string) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const data = value as Record<string, unknown>;
  if (typeof data.name !== 'string' || typeof data.phone !== 'string' ||
    typeof data.requestId !== 'string' || data.consent !== true || data.consentVersion !== expectedVersion) return null;
  const name = data.name.trim();
  if ([...name].length < 1 || [...name].length > 40 || /[\p{Cc}\p{Cf}]/u.test(name)) return null;
  if (data.phone.length > 24 || !/^[\d ()+-]+$/.test(data.phone)) return null;
  let phone = data.phone.replace(/[ ()-]/g, '');
  if (phone.startsWith('+82')) phone = `0${phone.slice(3)}`;
  if (!/^(?:02\d{7,8}|0(?:[3-6][1-5]|70)\d{7,8}|01[016789]\d{7,8})$/.test(phone)) return null;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(data.requestId)) return null;
  if (!data.details || typeof data.details !== 'object' || Array.isArray(data.details)) return null;
  const { gender, birthDate, grade, diseases, mobility, meal, callDate, callTime, healthConsent } = data.details as Record<string, unknown>;
  if (typeof gender !== 'string' || !genders.includes(gender) ||
      typeof grade !== 'string' || !grades.includes(grade) ||
      typeof mobility !== 'string' || !mobilityOptions.includes(mobility) ||
      typeof meal !== 'string' || !mealOptions.includes(meal) ||
      typeof callDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(callDate) ||
      !Number.isFinite(Date.parse(callDate)) || new Date(callDate).toISOString().slice(0, 10) !== callDate ||
      typeof callTime !== 'string' || !availableCallTimes(callDate).includes(callTime) ||
      typeof diseases !== 'string' || !diseases.trim() || diseases.length > 1000 || diseases.includes('\0') ||
      healthConsent !== true) return null;
  if (typeof birthDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(birthDate) ||
      birthDate < '0001-01-01' || birthDate > todayInKorea() ||
      !Number.isFinite(Date.parse(birthDate)) || new Date(birthDate).toISOString().slice(0, 10) !== birthDate) return null;
  const details = { gender, birthDate, grade, diseases: diseases.trim(), mobility, meal, callDate, callTime, healthConsent };
  return { name, phone, details, consent: true, consentVersion: expectedVersion, requestId: data.requestId };
}

export async function POST(request: Request) {
  const config = getConsultationConfig();
  if (!config.enabled) return reply(503, '상담 접수 준비 중입니다. 공식 안내가 준비되면 신청하실 수 있습니다.');
  const originAllowed = usesPostgres() ? allowedOrigin(request) : request.headers.get('origin') === getConsultationOrigin();
  if (!originAllowed) return reply(403, '요청 출처를 확인할 수 없습니다.');
  if (request.headers.get('content-type')?.split(';', 1)[0].trim().toLowerCase() !== 'application/json') {
    return reply(415, '지원하지 않는 요청 형식입니다.');
  }
  if (limited()) return reply(429, '요청이 많습니다. 잠시 후 다시 시도해 주세요.');

  let raw: string | null;
  try { raw = await readBody(request); }
  catch { return reply(400, '입력 내용을 확인해 주세요.'); }
  if (raw === null) return reply(413, '요청 내용이 너무 큽니다.');
  let data: ReturnType<typeof validated>;
  try { data = validated(JSON.parse(raw), config.consentVersion); }
  catch { return reply(400, '입력 내용을 확인해 주세요.'); }
  if (!data) return reply(400, '입소 상담 신청 항목과 개인정보 및 민감정보 수집 동의를 확인해 주세요.');

  if (usesPostgres()) {
    try {
      const pool = await database();
      const values = [data.requestId, data.name, data.phone, data.consentVersion, data.details];
      const result = await pool.query(`INSERT INTO opening_consultations(id,name,phone,consent_version,details)
        VALUES($1,$2,$3,$4,$5) ON CONFLICT(id) DO NOTHING`, values);
      if (!result.rowCount) {
        const same = await pool.query('SELECT 1 FROM opening_consultations WHERE id=$1 AND name=$2 AND phone=$3 AND consent_version=$4 AND details=$5', values);
        if (!same.rowCount) return reply(409,'신청 정보가 변경되었습니다. 다시 신청해 주세요.');
      }
      return reply(200,'상담 요청을 접수했습니다.',{accepted:true,requestId:data.requestId});
    } catch {
      return reply(503,'저장 여부를 확인할 수 없습니다. 잠시 후 다시 신청해 주세요.');
    }
  }
  const destination = getConsultationDestination();
  if (!destination) return reply(503, '상담 접수 준비 중입니다.');
  const token = process.env.CONSULTATION_WEBHOOK_TOKEN?.trim();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Idempotency-Key': data.requestId,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
  try {
    const response = await fetch(destination, {
      method: 'POST',
      headers,
      body: JSON.stringify({ ...data, submittedAt: new Date().toISOString() }),
      redirect: 'error',
      signal: AbortSignal.timeout(8000),
      cache: 'no-store',
    });
    if (!response.ok) return reply(502, '접수를 확인하지 못했습니다. 입력 내용을 보존했으니 잠시 후 다시 시도해 주세요.');
    const receipt: unknown = await response.json();
    if (!receipt || typeof receipt !== 'object' ||
      (receipt as Record<string, unknown>).accepted !== true ||
      (receipt as Record<string, unknown>).requestId !== data.requestId) {
      return reply(502, '접수를 확인하지 못했습니다. 잠시 후 다시 시도해 주세요.');
    }
    return reply(200, '상담 요청을 보냈습니다.', { accepted: true, requestId: data.requestId });
  } catch (error) {
    const timedOut = error instanceof DOMException && (error.name === 'TimeoutError' || error.name === 'AbortError');
    return reply(timedOut ? 504 : 502, '접수 결과를 확인하지 못했습니다. 자동 재전송하지 않으니 잠시 후 다시 확인해 주세요.');
  }
}
