'use client';
import { useRef, useState, type FormEvent } from 'react';

import { genders, grades, mobilityOptions, mealOptions, availableCallTimes, todayInKorea, personalFields, healthFields } from './consultation-fields';

function Choice({ label, name, options }: { label: string; name: string; options: string[] }) {
  return <label className="field">{label}
    <select name={name} required defaultValue="" disabled={!options.length}>
      <option value="" disabled>{options.length ? '선택해 주세요' : '날짜를 먼저 선택해 주세요'}</option>
      {options.map(option => <option key={option}>{option}</option>)}
    </select>
  </label>;
}

type Config = { enabled: boolean; controller: string; retention: string; consentVersion: string };
export default function ConsultationForm({ config }: { config: Config }) {
  const [callDate, setCallDate] = useState('');
  const times = availableCallTimes(callDate);
  const [hasGrade, setHasGrade] = useState(false);
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const resultRef = useRef<HTMLParagraphElement>(null);
  const sending = useRef(false);
  const requestId = useRef<string | null>(null);
  const hasConsentText = !!(config.controller && config.retention && config.consentVersion);
  const showMessage = (text: string, next: 'success' | 'error') => {
    setMessage(text); setStatus(next);
    requestAnimationFrame(() => resultRef.current?.focus());
  };
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!config.enabled || sending.current || status === 'success') return;
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const name = String(data.get('name') ?? '').trim();
    const phone = String(data.get('phone') ?? '').trim();
    const consent = data.get('consent') === 'on';
    let normalizedPhone = phone.replace(/[ ()-]/g, '');
    if (normalizedPhone.startsWith('+82')) normalizedPhone = `0${normalizedPhone.slice(3)}`;
    if (!name || !/^[0-9+() -]+$/.test(phone) || !/^(?:02\d{7,8}|0(?:[3-6][1-5]|70)\d{7,8}|01[016789]\d{7,8})$/.test(normalizedPhone) || !consent) {
      showMessage('이름과 전화번호, 개인정보 수집 동의를 확인해 주세요.', 'error'); return;
    }
    const details = {
      gender: data.get('gender'), birthDate: data.get('birthDate'),
      grade: hasGrade ? data.get('grade') : '무',
      diseases: String(data.get('diseases') ?? '').trim(),
      mobility: data.get('mobility'), meal: data.get('meal'),
      callDate: data.get('callDate'), callTime: data.get('callTime'), healthConsent: data.get('healthConsent') === 'on',
    };
    if (!details.diseases) {
      showMessage('질환을 모두 적어 주세요. 질환이 없으면 ‘없음’을 입력해 주세요.', 'error');
      return;
    }
    if (!availableCallTimes(callDate).includes(String(details.callTime))) {
      showMessage('선택한 시간이 지났습니다. 통화 가능한 날짜와 시간을 다시 선택해 주세요.', 'error');
      return;
    }
    sending.current = true;
    setStatus('sending'); setMessage('');
    requestId.current ??= crypto.randomUUID();
    try {
      const response = await fetch('/api/consultation', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, details, consent, consentVersion: config.consentVersion, requestId: requestId.current }),
        signal: AbortSignal.timeout(12000),
      });
      const result = await response.json();
      if (!response.ok || result.accepted !== true || result.requestId !== requestId.current) {
        showMessage(response.status === 429 ? '신청이 집중되고 있습니다. 잠시 후 다시 시도해 주세요.' : '접수를 확인하지 못했습니다. 입력한 내용은 유지됩니다. 잠시 후 다시 확인해 주세요.', 'error');
        return;
      }
      form.reset();
      setCallDate('');
      setHasGrade(false);
      showMessage(`상담 요청이 접수되었습니다. 통화 희망 일시 ${callDate} ${details.callTime}`, 'success');
    } catch {
      showMessage('전송 결과를 확인하지 못했습니다. 중복 접수 방지를 위해 자동으로 다시 보내지 않습니다.', 'error');
    } finally { sending.current = false; }
  }
  return <form className="consultation-form" method="post" action="/api/consultation" onSubmit={submit} aria-labelledby="form-title" aria-describedby={!config.enabled ? 'form-unavailable' : undefined}>
    <noscript><p className="form-notice">온라인 상담 신청은 JavaScript를 켠 뒤 이용해 주세요.</p></noscript>
    <div className="form-heading"><h3 id="form-title">온라인 입소상담 신청</h3></div>
    {!config.enabled && <p className="form-notice" id="form-unavailable">상담 접수 준비 중입니다. 현재 입력·전송되지 않습니다.</p>}
    <fieldset disabled={!config.enabled || status === 'sending' || status === 'success'} onChange={() => { requestId.current = null; }}>
      <legend>입소 대상자</legend>
      <div className="consult-fields">
        <label className="field">성명<input name="name" autoComplete="off" required maxLength={40}/></label>
        <Choice label="성별" name="gender" options={genders}/>
        <label className="field">생년월일<input name="birthDate" type="date" min="0001-01-01" max={todayInKorea()} required/></label>
      </div>
      <div className="consult-fields">
        <label className="field">보호자 연락처<input name="phone" type="tel" autoComplete="tel" placeholder="010-0000-0000" required maxLength={20}/></label>
      </div>
      <div className="consult-fields">
        <label className="field">통화 가능 날짜
          <input type="date" name="callDate" required min={todayInKorea()} max="9999-12-31"
            value={callDate} onChange={event => setCallDate(event.target.value)}/>
        </label>
        <Choice key={callDate} label="통화 가능 시간 (09:00~17:00)" name="callTime" options={times}/>
      </div>
      {callDate && !times.length && <p role="status">해당 날짜의 통화 가능 시간이 지났습니다. 이후 날짜를 선택해 주세요.</p>}
      <div className="consult-fields">
        <label className="field">장기요양등급 유무
          <select name="hasGrade" defaultValue="" required onChange={e => setHasGrade(e.target.value === '유')}>
            <option value="" disabled>선택해 주세요</option>
            <option>유</option><option>무</option>
          </select>
        </label>
        {hasGrade && <Choice label="장기요양등급" name="grade" options={grades.slice(1)}/>}
      </div>
      <label className="field">어르신 질환
        <textarea name="diseases" required rows={3} maxLength={1000} placeholder="질환을 모두 적어 주세요. 없으면 ‘없음’을 입력해 주세요."/>
      </label>
      <div className="consult-fields">
        <Choice label="거동 가능 여부" name="mobility" options={mobilityOptions}/>
        <Choice label="식사 보조 여부" name="meal" options={mealOptions}/>
      </div>
      <details className="privacy-details"><summary>개인정보 수집·이용 안내 <span aria-hidden="true">+</span></summary>{hasConsentText ? <div><dl><div><dt>수집 주체</dt><dd>{config.controller}</dd></div><div><dt>수집 목적</dt><dd>입소 상담 및 돌봄 필요 사항 확인, 보호자 연락</dd></div><div><dt>개인정보</dt><dd>{personalFields}</dd></div><div><dt>민감정보</dt><dd>{healthFields}</dd></div><div><dt>보유 기간</dt><dd>{config.retention}</dd></div></dl><p>동의를 거부할 수 있으며, 동의하지 않으면 온라인 상담 신청이 제한됩니다.</p></div> : <p>수집 주체와 보유 기간 확인 후 안내됩니다. 확인 전에는 개인정보를 수집하지 않습니다.</p>}</details>
      <label className="consent-row"><input type="checkbox" name="consent" required/><span>개인정보 수집·이용에 동의합니다. <small>(필수)</small></span></label>
      <label className="consent-row"><input type="checkbox" name="healthConsent" required/><span>어르신의 민감정보(등급·질환·돌봄 필요 사항) 수집·이용에 동의합니다. <small>(필수)</small></span></label>
      <button className="button form-submit" type="submit">{status === 'sending' ? '접수 확인 중…' : status === 'success' ? '접수 완료' : '상담 신청하기'}<span aria-hidden="true">↗</span></button>
    </fieldset>
    <p className={`form-result ${status}`} role="status" aria-live="polite" aria-atomic="true" tabIndex={-1} ref={resultRef}>{message}</p>
  </form>;
}
