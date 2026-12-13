import type { Metadata } from 'next';
import { isPublic, publicUrl } from './site';
import './globals.css';

const title = '프리지아 요양원 | 충북 음성 개원 준비 중';
const description = '충북 음성에 문을 여는 프리미엄 요양원 프리지아의 돌봄 철학과 개원 및 입소 상담 안내를 만나보세요.';

export const metadata: Metadata = {
  metadataBase: publicUrl ?? new URL('http://127.0.0.1:3001'),
  title, description,
  robots: { index: isPublic, follow: isPublic },
  openGraph: { title, description, locale: 'ko_KR', type: 'website', siteName: '프리지아 요양원' },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ko"><body>{children}</body></html>;
}
