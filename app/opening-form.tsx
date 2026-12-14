'use client';

import { useRef, useState, type FormEvent } from 'react';
import { Icon } from './brand';
import styles from './preopen.module.css';

type Config = { local:boolean; controller:string; retention:string; version:string; enabled:boolean };

export default function OpeningForm({ config }: { config:Config }) {
  const busy = useRef(false);
  const [status, setStatus] = useState<'idle'|'busy'|'done'|'invalid'|'limited'|'error'>('idle');
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current || !config.enabled || status==='done') return;
    const form = event.currentTarget;
    const values = new FormData(form);
    const body = new URLSearchParams({
      phone:String(values.get('phone') ?? ''), consent:String(values.get('consent') ?? ''), version:config.version,
    });
    busy.current = true;
    setStatus('busy');
    try {
      const result = await fetch('/api/opening', {method:'POST', body, signal:AbortSignal.timeout(10000)});
      if (result.ok && (await result.json()).accepted === true) {
        form.reset();
        setStatus('done');
      } else setStatus(result.status===400 ? 'invalid' : result.status===429 ? 'limited' : 'error');
    } catch {
      setStatus('error');
    } finally {
      busy.current = false;
    }
  }

  return <form action="/api/opening" method="post" onSubmit={submit}>
    <fieldset disabled={!config.enabled||status==='busy'||status==='done'}>
      <legend className="sr-only">개원 알림 신청</legend>
      <div className={styles.entry}>
        <input name="phone" type="tel" inputMode="tel" aria-label="휴대폰 번호" placeholder="휴대폰 번호를 입력해 주세요"
          autoComplete="tel" maxLength={20} required/>
        <button type="submit">{status==='busy' ? '신청 중' : status==='done' ? '신청 완료' : '개원 알림 신청'} <Icon name="arrow"/></button>
      </div>
      <div className={styles.consent}>
        <label><input type="checkbox" required name="consent" value="yes"/> 개인정보 수집·이용에 동의합니다. (필수)</label>
        {config.enabled && <details><summary>내용 보기</summary>
          <p>{config.controller}에서 개원 일정과 입소 상담 안내 문자 발송을 위해 휴대폰 번호를 수집합니다. 보유 기간은 {config.retention}입니다. 동의를 거부할 수 있으며 거부 시 알림 신청이 어렵습니다.</p>
        </details>}
      </div>
      {!config.enabled && <p>개원 알림 신청을 준비 중입니다.</p>}
      {config.enabled && config.local && <p>로컬 테스트용입니다. 가상 번호만 입력해 주세요. 문자는 발송되지 않습니다.</p>}
      <p role="status" aria-live="polite">
        {status==='done' && (config.local ? '테스트 신청이 저장되었습니다.' : '개원 소식 신청이 완료되었습니다. 개원 일정이 정해지면 문자로 알려드릴게요.')}
        {status==='invalid' && '010으로 시작하는 휴대폰 번호와 동의를 확인해 주세요.'}
        {status==='limited' && '신청이 집중되고 있습니다. 잠시 후 다시 신청해 주세요.'}
        {status==='error' && '저장 여부를 확인할 수 없습니다. 잠시 후 다시 신청해 주세요.'}
      </p>
    </fieldset>
  </form>;
}
