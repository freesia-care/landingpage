import { cookies } from 'next/headers';
import type { Metadata } from 'next';
import { type Contact, authorized, contacts, cookieName, previewAuthorized, settings } from '../opening';
import Directory from './directory';
import styles from './admin.module.css';

export const dynamic = 'force-dynamic';
export const metadata:Metadata = { title:'개원 알림 관리 | 프리지아', robots:{index:false,follow:false} };
const messages:Record<string,string> = {
  login:'비밀번호를 확인해 주세요. 로그인 시도가 많으면 10분 후 다시 시도해 주세요.',
  saved:'변경한 내용을 저장했습니다.', invalid:'현재 상태를 확인한 후 다시 시도해 주세요.',
  unavailable:'처리하지 못했습니다. 데이터베이스 연결을 확인해 주세요.', logout:'로그아웃했습니다.',
};

export default async function Admin({ searchParams }:{searchParams:Promise<{result?:string}>}) {
  const { result } = await searchParams;
  const config = settings();
  const token = (await cookies()).get(cookieName)?.value;
  let preview = false;
  let rows: Contact[] | null = null;
  let error = '';
  try {
    if (await authorized(token)) rows = await contacts();
    else if (await previewAuthorized(token)) {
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
      <h1>개원 알림 신청자</h1>
      {preview && <p role="status">미리보기 모드입니다. 실제 신청자 정보는 표시되지 않습니다.</p>}
      <Directory rows={rows} today={new Date(Date.now()+9*3600000).toISOString().slice(0,10)}/>
    </> : <section className={styles.login}>
      <h1>개원 알림 관리</h1>
      {config.admin ? <form method="post" action="/admin/manage">
        <input type="hidden" name="action" value="login"/>
        <label>관리자 비밀번호<input type="password" name="password" autoComplete="current-password" required maxLength={500}/></label>
        <button>로그인</button>
      </form> : <p>관리자 설정을 완료해 주세요.</p>}
    </section>}
  </main>;
}
