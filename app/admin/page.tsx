import { cookies } from 'next/headers';
import type { Metadata } from 'next';
import { authorized, cookieName, database, previewAuthorized, settings } from '../opening';
import Completion from './completion';
import styles from './admin.module.css';

export const dynamic = 'force-dynamic';
export const metadata:Metadata = { title:'입소상담 관리 | 프리지아', robots:{index:false,follow:false} };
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
  let admin = false;
  let consultations: Consultation[] = [];
  let error = '';
  try {
    admin = await authorized(token);
    if (admin) {
      const db = await database();
      consultations = (await db.query<Consultation>(`
        SELECT id, name, phone, completed, details,
          to_char(created_at AT TIME ZONE 'Asia/Seoul','YYYY-MM-DD HH24:MI') AS received
        FROM opening_consultations
        ORDER BY completed, details->>'callTime', created_at
      `)).rows;
    } else if (await previewAuthorized(token)) {
      preview = true;
    }
  } catch {
    error = messages.unavailable;
  }
  const message = error || (result && Object.hasOwn(messages,result) ? messages[result] : '');
  return <main className={styles.panel}>
    <header>
      <a href="/"><img src="/brand/FREESIA-spacing.svg" alt="프리지아 홈"/></a>
      {(admin || preview) && <form method="post" action="/admin/manage"><button name="action" value="logout">로그아웃</button></form>}
    </header>
    {message && <p role="status">{message}</p>}
    {admin || preview ? <section>
      <h1>입소상담 신청</h1>
      {preview && <p role="status">미리보기 모드입니다. 실제 신청자 정보는 표시되지 않습니다.</p>}
      {!error && !preview && !consultations.length && <p>아직 접수된 입소상담이 없습니다.</p>}
      {consultations.length > 0 && <table className={styles.consultations} aria-label="입소상담 신청">
        <thead><tr>
          <th>성명</th><th>성별</th><th>생년월일</th><th>보호자 연락처</th><th>통화 희망</th>
          <th>장기요양등급</th><th>거동</th><th>식사</th><th>질환</th><th>접수 일시</th><th>상담 완료</th>
        </tr></thead>
        <tbody>
          {consultations.map(({ id, name, phone, received, completed, details }) =>
            <tr key={id} data-completed={completed}>
              <th scope="row">{name}</th>
              <td data-label="성별">{details.gender}</td>
              <td data-label="생년월일">{details.birthDate}</td>
              <td data-label="보호자 연락처"><a href={'tel:'+phone}>{phone.replace(/^(02|0\d{2})(\d{3,4})(\d{4})$/, '$1-$2-$3')}</a></td>
              <td data-label="통화 희망">{details.callTime}</td>
              <td data-label="장기요양등급">{details.grade}</td>
              <td data-label="거동">{details.mobility}</td>
              <td data-label="식사">{details.meal}</td>
              <td data-label="질환" className={styles.diseases}>{details.diseases}</td>
              <td data-label="접수 일시">{received}</td>
              <td><Completion id={id} name={name} completed={completed}/></td>
            </tr>
          )}
        </tbody>
      </table>}
    </section> : <section className={styles.login}>
      <h1>입소상담 관리</h1>
      {config.admin ? <form method="post" action="/admin/manage">
        <input type="hidden" name="action" value="login"/>
        <label>관리자 비밀번호<input type="password" name="password" autoComplete="current-password" required maxLength={500}/></label>
        <button>로그인</button>
      </form> : <p>관리자 설정을 완료해 주세요.</p>}
    </section>}
  </main>;
}
