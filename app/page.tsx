import Script from 'next/script';
import Image from 'next/image';
import { Icon } from './brand';
import PageMotion from './page-motion';
import { site, phoneHref } from './site';
import styles from './preopen.module.css';

export const dynamic = 'force-dynamic';

const mapHref = `https://map.naver.com/p/search/${encodeURIComponent(site.address)}`;

// 프리지아요양원 입소비용.xlsx · 2027년 수가, 월 30일 기준
const grades = ['1등급', '2등급', '3~5등급'];
const groups = ['일반 20%', '감경 8%', '감경 12%', '기초수급자'];
const daily = [96380, 89410, 84440];
const monthly = daily.map(rate => rate * 30);
const shares = [20, 8, 12, 0].map(percent =>
  monthly.map(total => Math.floor(total * percent / 1000) * 10)
);
const meals = 3800 * 3 * 30;
const snacks = 750 * 2 * 30;
const room = 10000 * 30;
const standard = shares.map(row => row.map(cost => cost === 0 ? 0 : cost + meals + snacks));
const doubleRoom = standard.map(row => row.map(cost => cost + room));

function FeeTable({ title, labels, rows, columns = grades }: {
  title: string;
  labels: string[];
  rows: (number | null)[][];
  columns?: string[];
}) {
  return <table>
    <caption>{title}</caption>
    <thead><tr><th scope="col">구분</th>{columns.map(col => <th scope="col" key={col}>{col}</th>)}</tr></thead>
    <tbody>{rows.map((row, i) => <tr key={labels[i]}>
      <th scope="row">{labels[i]}</th>
      {row.map((value, j) => <td key={columns[j]}>{value?.toLocaleString('ko-KR') ?? '—'}</td>)}
    </tr>)}</tbody>
  </table>;
}

export default function Preopen() {
  return <main id="top" className={styles.page}>
    <PageMotion/>
    <Script id="landing-header">{`
      (() => {
        const syncHeader = () => document.documentElement.toggleAttribute('data-scrolled', window.scrollY > 0);
        syncHeader();
        window.addEventListener('scroll', syncHeader, { passive: true });
      })();
    `}</Script>
    <a className="skip-link" href="#opening">개원 안내 바로가기</a>
    <section className={styles.hero} aria-labelledby="headline">
      <Image src="/bloom.webp" alt="" fill preload sizes="100vw" className={styles.bloom}/>
      <header className={styles.header}>
        <Image src="/brand/FREESIA-KR.svg" alt="프리지아 요양원" width={1772} height={433} unoptimized/>
        <a href={phoneHref}>전화상담하기 <Icon name="diagonal"/></a>
      </header>
      <div className={styles.headline}>
        <p data-reveal data-intro>충북 음성 프리미엄 요양원</p>
        <h1 id="headline" data-reveal="title" data-intro>
          <span style={{display:'block',color:'inherit'}}>프리지아,</span>
          <span style={{display:'block',color:'inherit'}}>곧 피어납니다<span>.</span></span>
        </h1>
      </div>
      <div className={styles.base}>
        <a href="#story"><Icon name="arrow"/>프리지아 이야기</a>
        <span lang="en">Opening Soon</span>
      </div>
    </section>

    <section id="story" className={styles.story} aria-labelledby="promise">
      <div className={styles.portrait}>
        <Image src="/walk.webp" fill sizes="100vw" alt="햇살이 비치는 숲길에서 팔짱을 끼고 서로를 바라보며 걷는 두 여성"/>
        <small className={styles.credit}>AI 연출 이미지</small>
      </div>
      <div className={styles.storyCopy}>
        <span data-reveal className={styles.mark} aria-hidden="true"/>
        <h2 id="promise" data-reveal="title">
          <span style={{display:'block'}}>살아온 시간에 걸맞은,</span>
          <span style={{display:'block'}}>품격 있는 일상.</span>
        </h2>
        <p data-reveal>한 사람의 삶에는 오랜 세월 쌓아온 취향과 습관, 그리고 소중한 기억이 깃들어 있습니다.</p>
        <p data-reveal>프리지아는 그 모든 시간을 존중합니다.<br/>세심한 돌봄과 정제된 공간, 한 분 한 분을 위한 배려로 삶의 품격이 온전히 이어지는 곳을 준비합니다.</p>
      </div>
    </section>

    <section id="opening" className={styles.opening} aria-labelledby="guide">
      <h2 id="guide" data-reveal="title"><span style={{display:'block'}}>개원 안내</span></h2>
      <div>
        <details data-reveal>
          <summary>입소비용</summary>
          <div className={styles.fees}>
            <small>2027년 수가 · 월 30일 · 단위 원</small>
            <FeeTable title="3~4인실 월 납부액" labels={groups} rows={standard}/>
            <FeeTable title="2인실 월 납부액" labels={groups} rows={doubleRoom}/>
            <FeeTable title="장기요양 수가" labels={['1일', '월 30일']} rows={[daily, monthly]}/>
            <FeeTable title="월 본인부담금" labels={groups} rows={shares}/>
            <FeeTable title="식비와 간식비" columns={['단가', '하루', '월 30일']}
              labels={['식비 3회', '간식비 2회', '합계']}
              rows={[[3800, 11400, meals], [750, 1500, snacks], [null, 12900, meals + snacks]]}/>
            <FeeTable title="상급병실료" columns={['단가', '하루', '월 30일']}
              labels={['2인실 1회']} rows={[[10000, 10000, room]]}/>
          </div>
        </details>
        <details data-reveal>
          <summary>위치안내</summary>
          <p>{site.address}<br/>
            <a href={mapHref} target="_blank" rel="noopener noreferrer">네이버지도 <Icon name="diagonal"/></a>
          </p>
        </details>
        <details data-reveal>
          <summary>입소상담</summary>
          <p><a href={phoneHref}>{site.phone}</a><br/>
            <a href="mailto:freesia-care@naver.com">freesia-care@naver.com</a>
          </p>
        </details>
      </div>
    </section>

    <section id="notify" className={styles.notify} aria-labelledby="notify-title">
      <div style={{animation:'none'}}>
        <h2 id="notify-title" data-reveal="title">
          <span style={{display:'block'}}>입소가 궁금하신가요?</span>
          <span style={{display:'block'}}>전화로 안내해 드립니다.</span>
        </h2>
        <a href={mapHref} target="_blank" rel="noopener noreferrer"
          style={{flexWrap:'wrap', gap:'4px 14px', marginTop:8}}>
          <span>{site.address}</span>
          <span style={{display:'inline-flex', alignItems:'center', color:'var(--yellow)'}}>
            네이버지도 <Icon name="diagonal"/>
          </span>
        </a>
      </div>
      <a className={styles.call} href={phoneHref} aria-label={`전화상담 ${site.phone}`}>{site.phone}</a>
    </section>

    <footer className={styles.footer}>
      <Image src="/brand/FREESIA-KR.svg" alt="프리지아 요양원" width={1772} height={433} unoptimized/>
      <a href="#top">맨 위로 <Icon name="arrow"/></a>
    </footer>
  </main>;
}
