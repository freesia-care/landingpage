import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

export const alt = '프리지아 요양원 · 충북 음성에서 개원 준비 중';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image() {
  const logo = await readFile(join(process.cwd(), 'public/brand/FREESIA-KR.svg'));
  return new ImageResponse(
    <div style={{ ...size, background: '#f9f8f1', color: '#263522', display: 'flex',
      flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <img width={800} height={195} alt="프리지아 요양원" src={'data:image/svg+xml;base64,' + logo.toString('base64')}/>
      <div style={{ fontSize: 24, letterSpacing: 6, marginTop: 68 }}>OPENING SOON IN EUMSEONG</div>
    </div>, size);
}
