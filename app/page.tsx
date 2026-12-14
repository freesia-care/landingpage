import Image from 'next/image';
import { Icon } from './brand';
import { settings } from './opening';
import PageMotion from './page-motion';
import OpeningForm from './opening-form';
import { site, phoneHref } from './site';
import styles from './preopen.module.css';

export const dynamic = 'force-dynamic';

export default function Preopen() {
  const {enabled, local, controller, retention, version} = settings();
  return <main id="top" className={styles.page}>
    <PageMotion/>
    <a className="skip-link" href="#opening">개원 안내 바로가기</a>
    <section className={styles.hero} aria-labelledby="headline">
      <Image src="/bloom.webp" alt="" fill preload sizes="100vw" className={styles.bloom}/>
      <header className={styles.header}>
        <Image src="/brand/en-light.png" alt="프리지아 요양원" width={1000} height={179} unoptimized/>
        <a href="#notify">개원 알림 신청 <Icon name="diagonal"/></a>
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
        <Image src="/walk.webp" fill sizes="(max-width: 760px) 90vw, 42vw" alt="나무 그늘 아래 팔짱을 끼고 산책하는 모녀를 그린 AI 이미지"/>
      </div>
      <div>
        <Image data-reveal className={styles.mark} src="/brand/mark.png" width={512} height={523} alt=""/>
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
        <details data-reveal open>
          <summary>개원일과 입소 신청 일정이 궁금합니다.</summary>
          <p>개원일과 입소 신청 일정은 확정되는 대로 홈페이지에 공지하겠습니다. <a href="#notify" style={{display:'inline',textDecoration:'underline',textUnderlineOffset:'4px'}}>개원 알림 신청</a>에서 휴대폰 번호를 남겨 주시면 문자로도 안내해 드립니다.</p>
        </details>
        <details data-reveal>
          <summary>프리지아는 어디에 문을 여나요?</summary>
          <p>{site.address || '프리지아는 충청북도 음성군에 자리하고 있습니다. 방문 일정이 정해지는 대로 상세 주소와 오시는 길을 함께 안내해 드리겠습니다.'}</p>
        </details>
        <details data-reveal>
          <summary>입소 상담은 어떻게 신청할 수 있나요?</summary>
          {phoneHref && <p><a href={phoneHref}>{site.phone}</a>로 연락해 주시면 어르신의 평소 생활과 돌봄에 관한 이야기를 먼저 듣고 입소 절차를 안내해 드리겠습니다.</p>}
          {!phoneHref && <p>현재는 개원 소식 알림만 신청하실 수 있습니다. 상담 일정과 신청 방법은 접수에 앞서 안내해 드립니다. 알림 신청으로 입소 대기 순번이 부여되지는 않습니다.</p>}
        </details>
        <details data-reveal>
          <summary>입소 비용과 생활 공간은 언제 확인할 수 있나요?</summary>
          <p>입소 비용은 세부 기준이 확정되면 항목별로 안내해 드립니다. 어르신이 편히 쉬실 생활실과 함께 시간을 보내실 공용 공간은 촬영을 마치는 대로 사진으로 소개해 드리겠습니다.</p>
        </details>
      </div>
    </section>

    <section id="notify" className={styles.notify} aria-labelledby="notify-title">
      <div style={{animation:'none'}}>
        <h2 id="notify-title" data-reveal="title">
          <span style={{display:'block'}}>프리지아의 첫 소식을</span>
          <span style={{display:'block'}}>가장 먼저 전해드립니다.</span>
        </h2>
        <p data-reveal>개원 일정과 입소 상담에 관한 소식을 문자로 안내해 드립니다.</p>
      </div>
      <OpeningForm config={{enabled,local,controller,retention,version}}/>
    </section>

    <footer className={styles.footer}>
      <Image src="/brand/kr.png" alt="프리지아 요양원" width={1000} height={161} unoptimized/>
      <a href="#top">맨 위로 <Icon name="arrow"/></a>
    </footer>
  </main>;
}
