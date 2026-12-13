import { notFound } from 'next/navigation';
import { getPost, getWaiting, listMeals, listPosts, type Board } from '../cms';

type Query = Record<string, string | string[] | undefined>;
export function BoardView({ board, base, detail, query }: { board: Board; base: string; detail?: string; query: Query }) {
  const search = typeof query.q === 'string' ? query.q.trim().slice(0, 100) : '';
  const requestedPage = typeof query.page === 'string' ? Number(query.page) : 1;
  const qs = new URLSearchParams();
  if (search) qs.set('q', search);
  if (Number.isSafeInteger(requestedPage) && requestedPage > 1) qs.set('page', String(requestedPage));
  const suffix = qs.size ? '?' + qs : '';
  if (detail) {
    const post = getPost(board, detail);
    if (!post) notFound();
    return <article className="sub-post">
      <div className="sub-post-heading"><h2>{post.title}</h2><time dateTime={post.date}>{post.date}</time></div>
      {post.imageUrl && <img src={post.imageUrl} alt={post.title} className="sub-post-image" />}
      <p className="sub-prewrap">{post.body}</p>
      {post.attachmentUrl && <a className="sub-file" href={post.attachmentUrl} download>{post.attachmentName || '첨부파일'} 다운로드 ↓</a>}
      <p><a className="sub-action secondary" href={base + suffix}>목록으로</a></p>
    </article>;
  }
  const posts = listPosts(board).filter(post => !search || (post.title + ' ' + post.body).toLocaleLowerCase().includes(search.toLocaleLowerCase()));
  const pageCount = Math.ceil(posts.length / 10);
  const page = Math.min(Math.max(Number.isSafeInteger(requestedPage) ? requestedPage : 1, 1), pageCount || 1);
  const shown = posts.slice((page - 1) * 10, page * 10);
  const pageLink = (p: number) => base + '?' + new URLSearchParams({ ...(search ? {q:search} : {}), page:String(p) });
  return <>
    <div className="sub-list-tools"><p>총 <strong>{posts.length}</strong>건</p>
      <form className="sub-search" action={base} role="search"><label className="sr-only" htmlFor="board-search">게시물 검색</label><input id="board-search" type="search" name="q" maxLength={100} placeholder="제목 또는 내용 검색" defaultValue={search}/><button type="submit">검색</button></form>
    </div>
    {shown.length ? (board === 'album' ? <div className="sub-albums">{shown.map(post => <a href={base+'/'+post.id+suffix} key={post.id}>
      {post.imageUrl ? <img src={post.imageUrl} alt="" loading="lazy"/> : <div className="sub-no-photo">사진 준비 중</div>}<h2>{post.title}</h2><time>{post.date}</time></a>)}</div>
      : <ul className="sub-post-list">{shown.map(post => <li key={post.id}><a href={base+'/'+post.id+suffix}><strong>{post.title}</strong><time>{post.date}</time><span aria-hidden="true">→</span></a></li>)}</ul>)
      : <div className="sub-empty">{search ? <>검색 결과가 없습니다. <a href={base}>전체 글 보기</a></> : '아직 등록된 게시물이 없습니다.'}</div>}
    {pageCount > 1 && <nav className="sub-pager" aria-label="게시판 페이지">{page > 1 && <a href={pageLink(page-1)}>이전</a>}<span>{page} / {pageCount}</span>{page < pageCount && <a href={pageLink(page+1)}>다음</a>}</nav>}
  </>;
}
const weekdays = ['일','월','화','수','목','금','토'];
function addDays(day: string, amount: number) {
  const date = new Date(day+'T00:00:00Z');
  date.setUTCDate(date.getUTCDate()+amount);
  return date.toISOString().slice(0,10);
}
export function MealsView({ query }: { query: Query }) {
  const today = new Date(Date.now()+9*60*60*1000).toISOString().slice(0,10);
  const value = typeof query.date === 'string' ? query.date : '';
  const dateInput = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(value+'T00:00:00Z') : null;
  const selected = dateInput && Number.isFinite(+dateInput) && dateInput.toISOString().slice(0,10) === value && value >= '1900-01-01' && value <= '2099-12-31' ? value : today;
  const start = addDays(selected,-new Date(selected+'T00:00:00Z').getUTCDay());
  const week = Array.from({length:7},(_,i)=>addDays(start,i));
  const meal = listMeals(start,week[6]).find(entry => entry.date === selected);
  return <section aria-label="주간 식단">
    <div className="sub-week-head"><a aria-label="이전 주" href={'?date='+addDays(selected,-7)}>←</a><h2>{start.replaceAll('-','.')} – {week[6].slice(5).replace('-','.')}</h2><a aria-label="다음 주" href={'?date='+addDays(selected,7)}>→</a></div>
    <div className="sub-days">{week.map((day,i)=><a key={day} aria-current={selected===day?'date':undefined} href={'?date='+day}>{weekdays[i]}<strong>{Number(day.slice(-2))}</strong></a>)}</div>
    <div className="sub-meal-head"><h3>{Number(selected.slice(5,7))}월 {Number(selected.slice(8))}일 식단</h3><a href={'?date='+today}>오늘 보기</a></div>
    {meal ? <dl className="sub-data">{[['아침',meal.breakfast],['오전 간식',meal.morningSnack],['점심',meal.lunch],['오후 간식',meal.afternoonSnack],['저녁',meal.dinner],['영양 정보',meal.nutrition]].map(([label,value])=><div key={label}><dt>{label}</dt><dd className="sub-prewrap">{value || '기재되지 않음'}</dd></div>)}</dl> : <div className="sub-empty">이 날짜에 등록된 식단이 없습니다.</div>}
  </section>;
}
export function WaitingView({ gender }: { gender?: string }) {
  if (!gender) return <><p className="sub-lead">남성·여성 대기 현황에서 대기번호와 최근 갱신일을 확인할 수 있습니다.</p>
    <p>공개 명단에서는 어르신 성함의 일부를 가립니다. 대기 현황은 마지막 갱신 시점을 기준으로 표시합니다.</p><a href="/admission/consultation" className="sub-action">입소 상담 안내 →</a></>;
  if (gender !== 'male' && gender !== 'female') notFound();
  const { updatedAt,entries } = getWaiting(gender);
  return <><div className="sub-list-tools"><p>{updatedAt ? <>공개 인원 <strong>{entries.length}</strong>명</> : '명단 공개 준비 중'}</p>{updatedAt && <small>최근 갱신 {new Date(updatedAt).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'})}</small>}</div>
    {entries.length ? <table className="sub-table"><caption className="sr-only">입소대기 명단</caption><thead><tr><th scope="col">대기번호</th><th scope="col">어르신 성함</th></tr></thead><tbody>{entries.map(entry=><tr key={entry.rank}><td>{entry.rank}</td><td>{entry.name}</td></tr>)}</tbody></table> : <p className="sub-empty">현재 공개된 대기 명단이 없습니다.</p>}</>;
}
