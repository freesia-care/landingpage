'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { navigation } from './navigation';
import { Brand, Icon } from './brand';

export default function SiteHeader() {
  const [menu, setMenu] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const root = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const active = navigation.find(group => group.slug === menu);
  function close() { setMobile(false); setMenu(null); }
  useEffect(() => {
    function outside(e: PointerEvent) { if (!root.current?.contains(e.target as Node)) close(); }
    function escape(e: KeyboardEvent) {
      if (e.key !== 'Escape') return;
      if (mobile) toggle.current?.focus();
      else if (menu) root.current?.querySelector<HTMLButtonElement>('[aria-expanded="true"]')?.focus();
      close();
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    window.addEventListener('popstate', close);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); window.removeEventListener('popstate', close); };
  }, [mobile, menu]);
  return <header ref={root} className="site-head" onBlur={e => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) close(); }} onClick={e => { if ((e.target as Element).closest('a')) close(); }}>
    <div className="site-frame head-row"><Brand/>
      <nav aria-label="주 메뉴" className="primary-nav">{navigation.map(group => <button type="button" key={group.slug} aria-expanded={menu === group.slug} onClick={() => setMenu(menu === group.slug ? null : group.slug)}>{group.label}</button>)}</nav>
      <div className="head-actions"><Link className="pill head-contact" href="/admission/consultation">입소 상담 <Icon name="diagonal"/></Link><button className="mobile-toggle" ref={toggle} aria-expanded={mobile} aria-label={mobile ? '메뉴 닫기' : '메뉴 열기'} onClick={() => {setMobile(!mobile);setMenu(null);}}><Icon name={mobile ? 'close' : 'menu'}/></button></div>
    </div>
    {active && !mobile && <div className="desktop-panel"><div className="site-frame panel-inner"><strong>{active.label}</strong><div>{active.items.map(item => <Link key={item.slug} href={'/'+active.slug+'/'+item.slug}>{item.label}</Link>)}</div></div></div>}
    {mobile && <nav aria-label="모바일 메뉴" className="mobile-panel">{navigation.map(group => <div key={group.slug}><button onClick={() => setMenu(menu === group.slug ? null : group.slug)} aria-expanded={menu === group.slug}>{group.label}<span>{menu === group.slug ? '−' : '+'}</span></button>{menu === group.slug && group.items.map(item => <Link key={item.slug} href={'/'+group.slug+'/'+item.slug}>{item.label}</Link>)}</div>)}<Link href="/info/sitemap">전체 메뉴</Link></nav>}
  </header>;
}
