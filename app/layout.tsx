import type { Metadata } from 'next';
import Link from 'next/link';
import { isPublic, publicUrl } from './site';
import SiteHeader from './site-header';
import { Brand } from './brand';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: publicUrl ?? new URL('http://localhost:3000'),
  title: '프리지아 요양원 | 충북 음성 프리미엄 요양원',
  description: '충북 음성에서 개원을 준비하는 프리미엄 요양원 프리지아의 입소 안내, 돌봄 서비스, 식단과 기관 소식을 확인하세요.',
  robots: { index: isPublic, follow: isPublic },
  openGraph: { title: '프리지아 요양원', locale: 'ko_KR', type: 'website', siteName: '프리지아 요양원' },
};
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) {
  return <html lang="ko"><body>
    <a className="skip-link" href="#main">본문 바로가기</a><SiteHeader/>
    {children}
    <footer className="site-foot"><div className="site-frame foot-row"><Brand korean/><nav aria-label="하단 메뉴" className="footer-links"><Link href="/info/privacy">개인정보 처리방침</Link><Link href="/info/terms">이용약관</Link><Link href="/info/sitemap">사이트맵</Link><Link href="/staff">직원 로그인</Link></nav></div></footer>
  </body></html>;
}
