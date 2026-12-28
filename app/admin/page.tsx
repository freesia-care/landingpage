import { cookies } from 'next/headers';
import type { Metadata } from 'next';
import { type Contact, authorized, contacts, cookieName, database, previewAuthorized, settings } from '../opening';
import Directory from './directory';
import styles from './admin.module.css';

export const dynamic = 'force-dynamic';
export const metadata:Metadata = { title:'입소상담·개원 알림 관리 | 프리지아', robots:{index:false,follow:false} };
const messages:Record<string,string> = {
  login:'비밀번호를 확인해 주세요. 로그인 시도가 많으면 10분 후 다시 시도해 주세요.',
  saved:'변경한 내용을 저장했습니다.', invalid:'현재 상태를 확인한 후 다시 시도해 주세요.',
  unavailable:'처리하지 못했습니다. 데이터베이스 연결을 확인해 주세요.', logout:'로그아웃했습니다.',
};

type Consultation = {
  id: string;
  name: string;
  phone: string;
  received: string;
  completed: boolean;
  details: {
    callDate: string;
    callTime: string;
    birthDate: string;
    gender: string;
    grade: string;
    mobility: string;
    meal: string;
    diseases: string;
  };
};

export default async function Admin({ searchParams }:{searchParams:Promise<{result?:string}>}) {
  const { result } = await searchParams;
  const config = settings();
  const token = (await cookies()).get(cookieName)?.value;
  let preview = false;
  let rows: Contact[] | null = null;
  let consultations: Consultation[] = [];
  let error = '';
  try {
    if (await authorized(token)) {
      rows = await contacts();
      const db = await database();
      consultations = (await db.query<Consultation>(`
        SELECT id, name, phone, completed, details,
          to_char(created_at AT TIME ZONE 'Asia/Seoul','YYYY-MM-DD HH24:MI') AS received
        FROM opening_consultations
        ORDER BY completed, details->>'callDate', details->>'callTime', created_at
      `)).rows;
    } else if (await previewAuthorized(token)) {
      preview = true;
      rows = [];
    }
  } catch {
    error = messages.unavailable;
  }
  const message = error || (result && Object.hasOwn(messages,result) ? messages[result] : '');
  return <main className={styles.panel}>
    <header>
      <a href="/"><img src="/brand/FREESIA-spacing.svg" alt="프리지아 홈"/></a>
      {rows && <form method="post" action="/admin/manage"><button name="action" value="logout">로그아웃</button></form>}
    </header>
    {message && <p role="status">{message}</p>}
    {rows ? <>
      {!preview && <section>
        <h1>입소상담 신청</h1>
        {!error && !consultations.length && <p>아직 접수된 입소상담이 없습니다.</p>}
        <ul className={styles.consultations}>
          {consultations.map(({ id, name, phone, received, completed, details }) =>
            <li key={id}>
              <div><strong>{name}</strong><small>접수 {received}</small></div>
              <a href={'tel:'+phone}>보호자 {phone}</a>
              <span>통화 희망 {details.callDate} {details.callTime}<small>{completed ? '상담 완료' : '상담 대기'}</small></span>
              <form method="post" action="/admin/manage">
                <input type="hidden" name="action" value="consultation"/>
                <input type="hidden" name="id" value={id}/>
                <button name="status" value={completed ? 'pending' : 'done'}>{completed ? '대기로 변경' : '상담 완료'}</button>
              </form>
              <details>
                <summary>{name} 입소 대상자 정보</summary>
                <p>성별 {details.gender} · 생년월일 {details.birthDate} · 장기요양등급 {details.grade}</p>
                <p>거동 {details.mobility} · 식사 {details.meal}</p>
                <p>질환 {details.diseases}</p>
              </details>
            </li>
          )}
        </ul>
      </section>}
      <h1>개원 알림 신청자</h1>
      {preview && <p role="status">미리보기 모드입니다. 실제 신청자 정보는 표시되지 않습니다.</p>}
      <Directory rows={rows} today={new Date(Date.now()+9*3600000).toISOString().slice(0,10)}/>
    </> : <section className={styles.login}>
      <h1>입소상담·개원 알림 관리</h1>
      {config.admin ? <form method="post" action="/admin/manage">
        <input type="hidden" name="action" value="login"/>
        <label>관리자 비밀번호<input type="password" name="password" autoComplete="current-password" required maxLength={500}/></label>
        <button>로그인</button>
      </form> : <p>관리자 설정을 완료해 주세요.</p>}
    </section>}
  </main>;
}
