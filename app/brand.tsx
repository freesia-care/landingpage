import Image from 'next/image';
import Link from 'next/link';

export function Brand({ korean = false }: { korean?: boolean }) {
  return <Link className="site-brand" href="/" aria-label="프리지아 요양원 홈">
    {korean ? <Image src="/brand/FREESIA-KR.svg" width={1772} height={433} alt="프리지아 요양원" unoptimized/> :
      <>
        <Image src="/brand/FREESIA-spacing.svg" width={1772} height={433} alt="FREESIA Senior Living & Care" unoptimized/>
        <Image className="brand-light" src="/brand/FREESIA-light.svg" width={1772} height={433} alt="" unoptimized/>
      </>}
  </Link>;
}

const shapes = {
  guide: <><path d="M3.5 5.5c3-1 5.5-.6 8.5 1.4 3-2 5.5-2.4 8.5-1.4v13c-3-1-5.5-.6-8.5 1.4-3-2-5.5-2.4-8.5-1.4z"/><path d="M12 7v13"/></>,
  fees: <><path d="M6 3h12v18l-3-1.5-3 1.5-3-1.5L6 21z"/><path d="M9 8h6m-6 4h6m-6 4h3"/></>,
  waiting: <><circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 9-5.2"/><circle cx="17" cy="16" r="4"/><path d="M17 14v2l1.4 1"/></>,
  meals: <><path d="M3 12h18a9 9 0 0 1-18 0zm5 9h8M8 8c-2-2 2-2 0-5m5 5c-2-2 2-2 0-5m5 5c-2-2 2-2 0-5"/></>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  diagonal: <path d="M6 18 18 6M7 6h11v11"/>,
  menu: <path d="M3 6h18M3 12h18M3 18h18"/>,
  close: <path d="m5 5 14 14M19 5 5 19"/>,
};
export function Icon({ name }: {name: keyof typeof shapes}) {
  return <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">{shapes[name]}</svg>;
}
