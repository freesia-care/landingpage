'use client';
import { useEffect } from 'react';

export default function PageMotion() {
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const animations = new Set<Animation>();
    let frame = 0;
    const cancelScroll = () => cancelAnimationFrame(frame);
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        if (media.matches) return;
        const animation = entry.target.animate(
          [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 900, easing: 'cubic-bezier(.22,.61,.36,1)', fill: 'none' },
        );
        animations.add(animation);
        animation.finished.finally(() => animations.delete(animation)).catch(() => {});
      });
    }, { threshold: 0.08 });
    // Base HTML remains visible without JavaScript or if animations fail.
    document.querySelectorAll('[data-reveal]').forEach(el => observer.observe(el));

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      const hash = link?.getAttribute('href');
      if (!hash || hash === '#') return;
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (!target) return;
      event.preventDefault();
      cancelScroll();
      const header = document.querySelector('header')?.getBoundingClientRect().height ?? 0;
      const start = window.scrollY;
      const end = Math.max(0, Math.min(start + target.getBoundingClientRect().top - header - 20, document.documentElement.scrollHeight - innerHeight));
      const finish = () => {
        if (location.hash !== hash) history.pushState(null, '', hash);
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      };
      if (media.matches || link?.classList.contains('skip-link')) {
        window.scrollTo(0, end);
        finish();
        return;
      }
      const began = performance.now();
      const duration = Math.min(1400, Math.max(900, Math.abs(end - start) * .35));
      const tick = (now: number) => {
        const t = Math.min(1, (now - began) / duration);
        const eased = t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
        window.scrollTo(0, start + (end - start) * eased);
        if (t < 1) frame = requestAnimationFrame(tick);
        else finish();
      };
      frame = requestAnimationFrame(tick);
    };
    const onMotionChange = () => { cancelScroll(); animations.forEach(a => a.cancel()); };
    document.addEventListener('click', onClick);
    window.addEventListener('wheel', cancelScroll, { passive: true });
    window.addEventListener('touchstart', cancelScroll, { passive: true });
    window.addEventListener('keydown', cancelScroll);
    media.addEventListener('change', onMotionChange);
    return () => {
      observer.disconnect(); onMotionChange();
      document.removeEventListener('click', onClick);
      window.removeEventListener('wheel', cancelScroll);
      window.removeEventListener('touchstart', cancelScroll);
      window.removeEventListener('keydown', cancelScroll);
      media.removeEventListener('change', onMotionChange);
    };
  }, []);
  return null;
}
