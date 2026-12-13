'use client';
import { useRef, useState, type FormEvent } from 'react';

type Config = { enabled: boolean; controller: string; retention: string; consentVersion: string };
export default function ConsultationForm({ config }: { config: Config }) {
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
    sending.current = true;
    setStatus('sending'); setMessage('');
    requestId.current ??= crypto.randomUUID();
    try {
      const response = await fetch('/api/consultation', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, consent, consentVersion: config.consentVersion, requestId: requestId.current }),
        signal: AbortSignal.timeout(12000),
      });
      const result = await response.json();
      if (!response.ok || result.accepted !== true || result.requestId !== requestId.current) {
        showMessage(response.status === 429 ? '신청이 집중되고 있습니다. 잠시 후 다시 시도해 주세요.' : '접수를 확인하지 못했습니다. 입력한 내용은 유지됩니다. 잠시 후 다시 확인해 주세요.', 'error');
        return;
      }
      form.reset();
      showMessage('상담 요청이 접수되었습니다.', 'success');
    } catch {
      showMessage('전송 결과를 확인하지 못했습니다. 중복 접수 방지를 위해 자동으로 다시 보내지 않습니다.', 'error');
    } finally { sending.current = false; }
  }
  return <form className="consultation-form" method="post" action="/api/consultation" onSubmit={submit} aria-labelledby="form-title" aria-describedby={!config.enabled ? 'form-unavailable' : undefined}>
    <noscript><p className="form-notice">온라인 상담 신청은 JavaScript를 켠 뒤 이용해 주세요.</p></noscript>
    <div className="form-heading"><h3 id="form-title">상담 신청</h3><span>이름과 연락처를 남겨주세요.</span></div>
    {!config.enabled && <p className="form-notice" id="form-unavailable">상담 접수 준비 중입니다. 현재 입력·전송되지 않습니다.</p>}
    <fieldset disabled={!config.enabled || status === 'sending' || status === 'success'}>
      <legend className="sr-only">신청자 정보</legend>
      <label className="field" htmlFor="consult-name">이름<input id="consult-name" name="name" autoComplete="name" placeholder="성함" required maxLength={40} onChange={() => { requestId.current = null; }}/></label>
      <label className="field" htmlFor="consult-phone">전화번호<input id="consult-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="010-0000-0000" required maxLength={20} onChange={() => { requestId.current = null; }}/></label>
      <details className="privacy-details"><summary>개인정보 수집·이용 안내 <span aria-hidden="true">+</span></summary>{hasConsentText ? <div><dl><div><dt>수집 주체</dt><dd>{config.controller}</dd></div><div><dt>수집 목적</dt><dd>상담 신청 확인 및 상담 연락</dd></div><div><dt>수집 항목</dt><dd>이름, 전화번호</dd></div><div><dt>보유 기간</dt><dd>{config.retention}</dd></div></dl><p>동의를 거부할 수 있으며, 동의하지 않으면 온라인 상담 신청이 제한됩니다.</p></div> : <p>수집 주체와 보유 기간 확인 후 안내됩니다. 확인 전에는 개인정보를 수집하지 않습니다.</p>}</details>
      <label className="consent-row"><input type="checkbox" name="consent" required/><span>개인정보 수집·이용에 동의합니다. <small>(필수)</small></span></label>
      <button className="button form-submit" type="submit">{status === 'sending' ? '접수 확인 중…' : status === 'success' ? '접수 완료' : '상담 신청하기'}<span aria-hidden="true">↗</span></button>
    </fieldset>
    <p className={`form-result ${status}`} role="status" aria-live="polite" aria-atomic="true" tabIndex={-1} ref={resultRef}>{message}</p>
  </form>;
}
