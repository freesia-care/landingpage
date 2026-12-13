import { cookies } from 'next/headers';
import type { Metadata } from 'next';
import { boards, getMealVersion, getWaiting, isBoard, listMeals, mealKeys, mealLabels, staffPosts, validDate, type Board, type Gender } from '../cms';
import { isStaff, sessionCookie, staffEnabled } from './session';
import './staff.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: '직원 관리 | 프리지아 요양원', robots: {index:false,follow:false} };
const endpoint = '/staff/manage';
const staffTabs = {...boards,meals:'식단표',waiting:'입소대기 명단'};
const today = () => new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul'}).format(new Date());
function Hidden({name,value}:{name:string;value:string|number}) {
  return <input type="hidden" name={name} value={value}/>;
}
function Posts({board,edit}:{board:Board;edit:string}) {
  const posts = staffPosts(board);
  const post = posts.find(p=>p.id===edit);
  return <div className="staff-columns">
    <section className="staff-card">
      <h2>{boards[board]} 목록</h2>
      <a className="staff-add" href={'/staff?tab='+board}>새 글 작성</a>
      {posts.length ? <ul className="staff-list">{posts.map(item=><li key={item.id}>
        <a href={'/staff?tab='+board+'&edit='+item.id} aria-current={item.id===edit?'page':undefined}>{item.title}</a>
        <small>{item.date} · {item.published?'공개':'비공개'}</small>
      </li>)}</ul> : <p>등록된 글이 없습니다.</p>}
    </section>
    <section className="staff-card">
      <h2>{post?'게시글 수정':'새 글 작성'}</h2>
      <form action={endpoint} method="post" encType="multipart/form-data" key={post?.id || board}>
        <Hidden name="action" value="post"/><Hidden name="board" value={board}/>
        <Hidden name="id" value={post?.id || ''}/><Hidden name="version" value={post?.version || 0}/>
        <label>제목<input name="title" defaultValue={post?.title} required maxLength={160}/></label>
        <label>게시 일자<input type="date" name="date" defaultValue={post?.date || today()} required/></label>
        <label>본문<textarea name="body" rows={8} defaultValue={post?.body} required maxLength={20000}/></label>
        <label>대표 이미지 · JPG, PNG (최대 4MB)<input name="image" type="file" accept="image/jpeg,image/png"/></label>
        {post?.imageUrl && <small>대표 이미지가 등록되어 있습니다. 새 파일을 선택하면 교체됩니다.</small>}
        <label>첨부파일 · PDF, JPG, PNG (최대 4MB)<input name="attachment" type="file" accept=".pdf,.jpg,.jpeg,.png"/></label>
        {post?.attachmentName && <small>등록된 첨부파일 · {post.attachmentName}</small>}
        <label className="staff-check"><input type="checkbox" name="published" value="yes" defaultChecked={post?!!post.published:true}/>홈페이지에 공개</label>
        <button type="submit">게시글 저장</button>
      </form>
    </section>
  </div>;
}
function Meals({date}:{date:string}) {
  const meal = listMeals(date,date)[0];
  return <section className="staff-card">
    <h2>식단표 관리</h2>
    <form className="staff-picker" action="/staff" method="get">
      <Hidden name="tab" value="meals"/><label>관리할 날짜<input type="date" name="date" defaultValue={date} required/></label><button>날짜 열기</button>
    </form>
    <h3>{date} 식단</h3>
    <form action={endpoint} method="post" key={date}>
      <Hidden name="action" value="meal"/><Hidden name="date" value={date}/>
      <Hidden name="version" value={getMealVersion(date)}/>
      <div className="staff-fields">{mealKeys.map(key=><label key={key}>{mealLabels[key]}<textarea name={key} defaultValue={meal?.[key]} rows={2} maxLength={600}/></label>)}</div>
      <button type="submit">식단 공개 저장</button>
    </form>
  </section>;
}
function Waitlist({gender}:{gender:Gender}) {
  const list = getWaiting(gender);
  return <section className="staff-card"><h2>입소대기 명단 관리</h2>
    <nav className="staff-tabs" aria-label="명단 구분">{(['male','female'] as const).map(g=>
      <a key={g} href={'/staff?tab=waiting&gender='+g} aria-current={gender===g?'page':undefined}>{g==='male'?'남성':'여성'} 대기자</a>)}</nav>
    <form action={endpoint} method="post" key={gender}>
      <Hidden name="action" value="waiting"/><Hidden name="gender" value={gender}/><Hidden name="updatedAt" value={list.updatedAt}/>
      <label>대기 순서대로 한 줄에 이름 하나씩 입력해 주세요.
        <textarea name="names" rows={12} defaultValue={list.entries.map(n=>n.name).join('\n')} maxLength={10000}/>
      </label>
      <small>저장할 때 이름의 일부를 가립니다. 첫 줄부터 대기번호 1번으로 공개됩니다.</small>
      <button type="submit">명단 공개 저장</button>
    </form>
  </section>;
}
export default async function Staff({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}) {
  const p = await searchParams;
  const current = (key:string) => typeof p[key]==='string' ? p[key] as string : '';
  const tab = current('tab') || 'notice';
  const error = current('error').slice(0,160);
  const active = isStaff((await cookies()).get(sessionCookie)?.value);
  const date = validDate(current('date')) ? current('date') : today();
  return <main id="main" className="staff-panel">
    <div className="staff-heading"><h1>직원 관리</h1>{active && <form action={endpoint} method="post"><Hidden name="action" value="logout"/><button>로그아웃</button></form>}</div>
    {error && <p className="staff-feedback" role="alert">{error}</p>}
    {current('saved')==='1' && active && <p className="staff-feedback" role="status">저장했습니다.</p>}
    {!active ? <section className="staff-card staff-login"><h2>직원 로그인</h2>
      {staffEnabled() ? <form action={endpoint} method="post">
        <Hidden name="action" value="login"/><label>직원 비밀번호<input name="password" type="password" autoComplete="current-password" required maxLength={500}/></label><button>로그인</button>
      </form>: <p>직원 비밀번호 설정 후 로그인할 수 있습니다.</p>}
    </section> : <>
      <nav className="staff-tabs" aria-label="관리 항목">{Object.entries(staffTabs).map(([key,title])=>
        <a key={key} href={'/staff?tab='+key} aria-current={key===tab?'page':undefined}>{title}</a>)}</nav>
      {tab==='meals' ? <Meals date={date}/> : tab==='waiting' ? <Waitlist gender={current('gender')==='female'?'female':'male'}/> : <Posts board={isBoard(tab)?tab:'notice'} edit={current('edit')}/>}
    </>}
  </main>;
}
