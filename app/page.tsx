import Script from 'next/script';
import Image from 'next/image';
import { Icon } from './brand';
import PageMotion from './page-motion';
import { site, phoneHref } from './site';
import styles from './preopen.module.css';

export const dynamic = 'force-dynamic';

const mapHref = `https://map.naver.com/p/search/${encodeURIComponent(site.address)}`;

// 프리지아요양원 입소비용.xlsx · Sheet1, A:F
const feeTables = [
  {
    title: '1. 2027년 수가',
    group: '기준',
    rows: [
      ['일반', null, '1등급', '2등급', '3~5등급'],
      ['1일 수가', null, 96380, 89410, 84440],
      ['월기준', null, 30, 30, 30],
      ['월금액', null, 2891400, 2682300, 2533200],
    ],
  },
  {
    title: '2. 본인부담금(확정)',
    group: '본인 부담금',
    rows: [
      ['구분', null, '1등급', '2등급', '3~5등급'],
      ['일반(20%)', null, 578280, 536460, 506640],
      ['감경대상자(8%)', null, 231310, 214580, 202650],
      ['감경대상자(12%)', null, 346960, 321870, 303980],
      ['기초수급자', null, 0, 0, 0],
    ],
  },
  {
    title: '3. 식비/간식비(확정)',
    group: '식비/ 간식비',
    rows: [
      ['구분', '단가', '제공회수/일', '일금액', '월금액'],
      ['식비', 3800, 3, 11400, 342000],
      ['간식비', 750, 2, 1500, 45000],
      [null, null, null, null, null],
      ['계', null, null, null, 387000],
    ],
  },
  {
    title: '4. 상급병실료(확정)',
    group: '상급 병실료',
    rows: [
      ['구분', '단가', '제공회수/일', '일금액', '월금액'],
      ['2인실', 10000, 1, 10000, 300000],
      ['계', null, null, null, 300000],
    ],
  },
  {
    title: '5. 총 납부비용 (2+3) : 3~4인 생활실 사용시',
    group: '일반병실',
    rows: [
      ['구분', null, '1등급', '2등급', '3~5등급'],
      ['일반', null, 965280, 923460, 893640],
      ['감경대상자(8%)', null, 618310, 601580, 589650],
      ['감경대상자(12%)', null, 733960, 708870, 690980],
      ['기초수급자', null, 0, 0, 0],
    ],
  },
  {
    title: '5.1 총 납부비용 (2+3+4) : 2인실 이용시',
    group: '상급병실 사용시',
    rows: [
      ['구분', null, '1등급', '2등급', '3~5등급'],
      ['일반', null, 1265280, 1223460, 1193640],
      ['감경대상자(8%)', null, 918310, 901580, 889650],
      ['감경대상자(12%)', null, 1033960, 1008870, 990980],
      ['기초수급자', null, 300000, 300000, 300000],
    ],
  },
] as const;

function FeeTables() {
  return <div className={styles.fees}>
    <small>{'<프리지아 요양원 입소비용 안내>'}</small>
    {feeTables.map(({ title, group, rows }) => (
      <div key={title} className={styles.feeScroll} tabIndex={0} role="region" aria-label={title}>
        <table>
          <caption>{title}</caption>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i}>
                {group === '기준' && i === 0 && <th scope="rowgroup" rowSpan={rows.length}>{group}</th>}
                {group !== '기준' && i === 0 && <th aria-hidden="true"/>}
                {group !== '기준' && i === 1 && <th scope="rowgroup" rowSpan={rows.length - 1}>{group}</th>}
                {row.map((cell, j) => {
                  if (i === 0) return <th scope="col" key={j}>{cell}</th>;
                  if (j === 0) return <th scope="row" key={j}>{cell}</th>;
                  return <td key={j}>{cell === 0 ? '-' : cell?.toLocaleString('ko-KR')}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ))}
  </div>;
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
          <FeeTables/>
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
