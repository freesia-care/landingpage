import Image from 'next/image';
import { Icon } from './brand';
import { getConsultationConfig } from './consultation-config';
import ConsultationForm from './consultation-form';
import { site, phoneHref } from './site';
import styles from './preopen.module.css';

export default function Preopen() {
  const config = getConsultationConfig();
  return <main id="top" className={styles.page}>
    <a className="skip-link" href="#opening">개원 안내 바로가기</a>
    <section className={styles.hero} aria-labelledby="headline">
      <Image src="/bloom.webp" alt="" fill preload sizes="100vw" className={styles.bloom}/>
      <header className={styles.header}>
        <Image src="/brand/en-light.png" alt="프리지아 요양원" width={1000} height={179} unoptimized/>
        <a href="#opening">개원 안내 <Icon name="diagonal"/></a>
      </header>
      <div className={styles.headline}>
        <p>충북 음성 프리미엄 요양원</p>
        <h1 id="headline">프리지아,<br/>곧 피어납니다<span>.</span></h1>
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
        <Image className={styles.mark} src="/brand/mark.png" width={512} height={523} alt=""/>
        <h2 id="promise">걸음의 속도는<br/>어르신이 정하시도록.</h2>
        <p>같은 산책길에서도 누군가는 아침 공기를 마시며 멀리 걷고, 누군가는 나무 한 그루 앞에서 오래 머무십니다.</p>
        <p>프리지아가 생각하는 좋은 돌봄은 한 분 한 분의 보폭을 기억하는 일입니다. 익숙한 생활과 작은 선택을 존중하는 집을 충북 음성에서 준비하고 있습니다.</p>
      </div>
    </section>

    <section id="opening" className={styles.opening} aria-labelledby="guide">
      <h2 id="guide">개원 안내</h2>
      <div>
        <details open>
          <summary>언제 문을 여나요?</summary>
          <p>현재 개원을 준비하고 있습니다. 개원일과 입소 신청 시작일이 정해지면 이 페이지에서 알려드리겠습니다.</p>
        </details>
        <details>
          <summary>어디에 위치하나요?</summary>
          <p>{site.address || '충청북도 음성군에 자리합니다. 방문 가능한 날짜와 상세 주소는 개원 일정과 함께 공개하겠습니다.'}</p>
        </details>
        <details>
          <summary>입소 상담은 어떻게 하나요?</summary>
          {phoneHref && <p><a href={phoneHref}>{site.phone}</a>로 전화해 주세요.</p>}
          {config.enabled && <p>아래 상담 신청란에 성함과 연락처를 남겨주세요.</p>}
          {!phoneHref && !config.enabled && <p>온라인 입소 상담과 대기 신청은 준비 중입니다. 신청 방법과 상담 연락처가 정해지면 이곳에 안내하겠습니다.</p>}
        </details>
        <details>
          <summary>입소 비용과 생활 공간이 궁금해요.</summary>
          <p>비용은 기준이 확정되면 항목별로 안내하겠습니다. 생활실과 공용 공간은 촬영을 마친 뒤 실제 사진으로 소개하겠습니다.</p>
        </details>
        {config.enabled && <ConsultationForm config={config}/>}
      </div>
    </section>

    <footer className={styles.footer}>
      <Image src="/brand/kr.png" alt="프리지아 요양원" width={1000} height={161} unoptimized/>
      <a href="#top">맨 위로 <Icon name="arrow"/></a>
    </footer>
  </main>;
}
