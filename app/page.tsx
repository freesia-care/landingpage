import Script from 'next/script';
import Image from 'next/image';
import { Icon } from './brand';
import ConsultationForm from './consultation-form';
import { getConsultationConfig } from './consultation-config';
import PageMotion from './page-motion';
import { site, phoneHref } from './site';
import styles from './preopen.module.css';

export const dynamic = 'force-dynamic';

const mapHref = `https://map.naver.com/p/search/${encodeURIComponent(site.address)}`;

const feeGroups = [
  {
    title: '3·4인실 이용 시 월 납부액', note: '본인부담금 + 식비·간식비',
    rows: [
      ['일반 (20%)', 965280, 923460, 893640],
      ['감경대상자 (12%)', 733960, 708870, 690980],
      ['감경대상자 (8%)', 618310, 601580, 589650],
      ['기초수급자', 0, 0, 0],
    ],
  },
  {
    title: '2인실 이용 시 월 납부액', note: '위 금액 + 상급병실료 300,000원',
    rows: [
      ['일반 (20%)', 1265280, 1223460, 1193640],
      ['감경대상자 (12%)', 1033960, 1008870, 990980],
      ['감경대상자 (8%)', 918310, 901580, 889650],
      ['기초수급자', 300000, 300000, 300000],
    ],
  },
  {
    title: '본인부담금 산정 내역', note: '',
    rows: [
      ['1일 수가', 96380, 89410, 84440],
      ['본인부담 일반 (20%)', 578280, 536460, 506640],
      ['본인부담 감경 (12%)', 346960, 321870, 303980],
      ['본인부담 감경 (8%)', 231310, 214580, 202650],
      ['본인부담 기초수급자', 0, 0, 0],
    ],
  },
] as const;

function AdmissionFees() {
  return <div className={styles.fees}>
    {feeGroups.map(({ title, note, rows }) => <table key={title}>
      <caption><strong>{title}</strong>{note && <small>{note}</small>}</caption>
      <thead><tr>{['구분','1등급','2등급','3~5등급'].map(label => <th scope="col" key={label}>{label}</th>)}</tr></thead>
      <tbody>{rows.map(([label, ...amounts]) => <tr key={label}>
        <th scope="row">{label}</th>
        {amounts.map((amount, index) => <td key={index}>{amount.toLocaleString('ko-KR')}</td>)}
      </tr>)}</tbody>
    </table>)}
    <div className={styles.feeBreakdown}>
      <div><strong>식비·간식비 월 387,000원</strong><br/>식비 3,800원 × 1일 3회 × 30일 = 342,000원<br/>간식비 750원 × 1일 2회 × 30일 = 45,000원</div>
      <div><strong>상급병실료 월 300,000원</strong><br/>2인실 이용 시에만 발생<br/>1일 10,000원 × 30일</div>
    </div>
    <ul>
      <li>계약의사 진료비 등은 위 금액에 포함되어 있지 않습니다.</li>
      <li>실제 납부액은 이용일수에 따라 달라질 수 있습니다.</li>
      <li>감경 대상 여부와 3~5등급의 시설 입소 가능 여부는 상담 시 확인해 드립니다.</li>
    </ul>
  </div>;
}

export default async function Preopen({ searchParams }: { searchParams: Promise<{ open?: string }> }) {
  const { open } = await searchParams;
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
        <details id="fees" open={open === 'fees'} data-reveal>
          <summary>입소비용</summary>
          <AdmissionFees/>
        </details>
        <details data-reveal>
          <summary>위치안내</summary>
          <p>{site.address}<br/>
            <a href={mapHref} target="_blank" rel="noopener noreferrer">네이버지도 <Icon name="diagonal"/></a>
          </p>
        </details>
        <details id="consultation" open={open === 'consultation'} data-reveal>
          <summary>입소상담</summary>
          <p><a href={phoneHref}>{site.phone}</a><br/>
            <a href="mailto:freesia-care@naver.com">freesia-care@naver.com</a>
          </p>
          <ConsultationForm config={getConsultationConfig()}/>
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
