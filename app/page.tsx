import HomeScenes from './home-scenes';
import Image from 'next/image';
import Link from 'next/link';
import { Icon } from './brand';
import { listPosts } from './cms';

export const dynamic = 'force-dynamic';

const shortcuts = [
  ['입소 절차', '/admission/guide'],
  ['입소 비용', '/admission/fees'],
  ['입소대기 현황', '/admission/waiting'],
  ['식단표', '/services/meals'],
] as const;

export default function Home() {
  const notices = listPosts('notice').slice(0, 3);
  const album = listPosts('album')[0];
  const job = listPosts('jobs')[0];

  return <main id="main" className="home">
    <HomeScenes/>
    <section className="site-frame story" id="story" aria-labelledby="story-title">
      <Link href="/about/vision/brand" aria-label="브랜드 소개">
        <Image src="/brand/mark.png" width={512} height={523} alt=""/>
      </Link>
      <div>
        <h2 id="story-title">아침을 어떻게 시작하는지부터<br/>여쭙겠습니다.</h2>
        <p>눈을 뜨면 라디오부터 켜는 분도, 차 한 잔을 들고 창가에 앉는 분도 계십니다. 프리지아가 생각하는 프리미엄 돌봄은 그 차이를 알고, 새집에서도 오래된 습관을 이어갈 수 있도록 돕는 일입니다.</p>
        <Link className="story-link" href="/about/vision">돌봄 철학 <Icon name="diagonal"/></Link>
      </div>
    </section>

    <nav className="site-frame home-shortcuts" aria-label="자주 찾는 안내">
      {shortcuts.map(([label, href]) => <Link key={href} href={href}>{label}<Icon name="diagonal"/></Link>)}
    </nav>

    <section className="site-frame home-bulletin" aria-labelledby="news-title">
      <Link className="facility-tile" href="/about/facilities">
        <Image src="/freesia-lounge-ai-v1.png" alt="" fill sizes="(max-width: 760px) 100vw, 52vw"/>
        <strong>시설 둘러보기 <Icon name="arrow"/></strong>
        <small>AI 공간 예시</small>
      </Link>
      <div className="bulletin-links"><h2 id="news-title">프리지아 소식</h2>
        <Link href="/news/notice">공지사항 <Icon name="arrow"/></Link>
        {notices.map(post => <Link key={post.id} className="bulletin-post" href={'/news/notice/' + post.id}>{post.title}<time>{post.date}</time></Link>)}
        <Link href={album ? '/news/album/' + album.id : '/news/album'}>활동 앨범 {album && <small>{album.title}</small>}<Icon name="arrow"/></Link>
        <Link href={job ? '/news/jobs/' + job.id : '/news/jobs'}>채용공고 {job && <small>{job.title}</small>}<Icon name="arrow"/></Link>
      </div>
    </section>
  </main>;
}
