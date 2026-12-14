'use client';
import { useState } from 'react';
import type { Contact } from '../opening';
import styles from './admin.module.css';

export default function Directory({ rows,today }:{rows:Contact[];today:string}) {
  const [query,search] = useState('');
  const [state,filter] = useState('all');
  const [page,move] = useState(0);
  const first = new Date(Date.parse(today) - 6*86400000).toISOString().slice(0,10);
  const pending = rows.filter(row => !row.sent).length;
  const matches = rows.filter(row => row.phone.includes(query.replace(/[ -]/g,'')) &&
    (state==='all' || (state==='sent') === !!row.sent));
  const stats = [
    ['전체 신청', rows.length], ['오늘',rows.filter(row=>row.registered.startsWith(today)).length],
    ['최근 7일',rows.filter(row=>row.registered>=first).length], ['발송 대기',pending],
  ];
  return <>
    <dl>{stats.map(([label,count]) => <div key={label}><dt>{label}</dt><dd>{count}</dd></div>)}</dl>
    <div className={styles.tools}>
      <input type="search" aria-label="번호 검색" placeholder="번호 검색" autoComplete="off" maxLength={15} value={query}
        onChange={e=>{search(e.target.value); move(0);}}/>
      <select aria-label="발송 상태" value={state} onChange={e=>{filter(e.target.value); move(0);}}>
        <option value="all">전체 상태</option><option value="pending">발송 대기</option><option value="sent">발송 완료</option>
      </select>
      <form method="post" action="/admin/manage"><button name="action" value="export" disabled={!pending}>대기 전체 CSV 다운로드</button></form>
    </div>
    <p>문자는 별도로 발송한 뒤 완료로 표시하세요. 철회 시 해당 번호와 동의 기록이 삭제됩니다.</p>
    <ul>
      {matches.slice(page*20,page*20+20).map(row=><li key={row.id}>
        <div><strong>{row.phone.replace(/^(010)(\d{4})(\d{4})$/, '$1-$2-$3')}</strong>
          <small>동의 {row.registered} · {row.version}</small></div>
        <span>{row.sent ? '완료 '+row.sent : '발송 대기'}</span>
        <form method="post" action="/admin/manage">
          <input type="hidden" name="id" value={row.id}/>
          <button name="action" value={row.sent?'undo':'mark'}>{row.sent?'대기로 변경':'완료로 표시'}</button>
        </form>
        <form method="post" action="/admin/manage" onSubmit={event=>{
          if (!window.confirm('이 신청을 철회하고 번호와 동의 기록을 삭제할까요?')) event.preventDefault();
        }}>
          <input type="hidden" name="id" value={row.id}/>
          <input type="hidden" name="action" value="withdraw"/>
          <button name="confirmed" value="yes" className={styles.withdraw}>신청 철회</button>
        </form>
      </li>)}
    </ul>
    {!matches.length && <p>{rows.length?'조건에 맞는 신청자가 없습니다.':'아직 신청자가 없습니다.'}</p>}
    {matches.length>20 && <nav>
      <button disabled={!page} onClick={()=>move(page-1)}>이전</button>
      {page+1} / {Math.ceil(matches.length/20)}
      <button disabled={(page+1)*20>=matches.length} onClick={()=>move(page+1)}>다음</button>
    </nav>}
  </>;
}
