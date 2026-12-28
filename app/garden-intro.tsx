'use client';

import { useEffect, useRef, useState } from 'react';
import { Icon } from './brand';
import styles from './preopen.module.css';

export default function GardenIntro() {
  const [compact, setCompact] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const dismissed = useRef(false);
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const paused = useRef(false);

  useEffect(() => {
    const media = matchMedia('(max-width: 1024px), (pointer: coarse) and (max-width: 1366px)');
    const update = () => setCompact(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const film = video.current!;
    const intro = film.parentElement!;
    const hero = document.getElementById('hero')!;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const syncHeader = () => document.documentElement.toggleAttribute('data-scrolled', hero.getBoundingClientRect().top < -1);
    const modal = dialog.current;
    if (modal && !dismissed.current && !location.hash && !new URLSearchParams(location.search).has('open') && window.scrollY === 0) {
      modal.showModal();
      modal.focus({ preventScroll: true });
    }
    const syncVideo = () => {
      if (!film.clientHeight || (modal && !modal.open)) return film.pause();
      if (paused.current || motion.matches || film.getBoundingClientRect().bottom < film.clientHeight * 0.01) film.pause();
      else void film.play().catch(error => {
        if ((modal && !modal.open) || error.name !== 'NotAllowedError' || film.muted || paused.current || !film.isConnected) return;
        film.muted = true;
        void film.play().catch(() => {});
      });
    };
    const arrow = intro.querySelector('a');
    let frame = 0;
    function cancel() {
      window.removeEventListener('wheel', holdScroll);
      cancelAnimationFrame(frame);
      frame = 0;
    }
    function holdScroll(event: WheelEvent) {
      if (event.ctrlKey || event.deltaY < 0) cancel();
      else if (event.deltaY > 0 && event.cancelable) event.preventDefault();
    }
    function advance(event: WheelEvent | MouseEvent) {
      if (event.ctrlKey || !event.cancelable) return;
      if (event instanceof WheelEvent) {
        if (event.deltaY < 0) return cancel();
        if (!event.deltaY || (!frame && window.scrollY > 0)) return;
      } else if (event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (frame) return;
      if (motion.matches) return hero.scrollIntoView({ behavior: 'instant' });
      window.addEventListener('wheel', holdScroll, { passive: false });
      const start = performance.now();
      const from = window.scrollY;
      function step(now: number) {
        // Quintic smootherstep starts and ends with zero velocity and acceleration.
        const t = Math.max(0, Math.min(1, (now - start) / 2100));
        const eased = t ** 3 * (10 - 15 * t + 6 * t ** 2);
        const target = window.scrollY + hero.getBoundingClientRect().top;
        window.scrollTo({ top: from + (target - from) * eased, behavior: 'instant' });
        if (t < 1) frame = requestAnimationFrame(step);
        else cancel();
      }
      frame = requestAnimationFrame(step);
    }
    arrow?.addEventListener('click', advance);
    window.addEventListener('touchstart', cancel, { passive: true });
    window.addEventListener('keydown', cancel);
    const observer = new IntersectionObserver(syncVideo, { threshold: 0.01 });
    observer.observe(film);
    motion.addEventListener('change', syncVideo);
    if (!modal) intro.addEventListener('wheel', advance, { passive: false });
    syncHeader();
    window.addEventListener('scroll', syncHeader, { passive: true });
    window.addEventListener('resize', syncHeader);
    return () => {
      cancel();
      film.pause();
      arrow?.removeEventListener('click', advance);
      window.removeEventListener('touchstart', cancel);
      window.removeEventListener('keydown', cancel);
      observer.disconnect();
      motion.removeEventListener('change', syncVideo);
      intro.removeEventListener('wheel', advance);
      window.removeEventListener('scroll', syncHeader);
      window.removeEventListener('resize', syncHeader);
    };
  }, [compact]);

  const player = <>
    <video ref={video} loop playsInline preload="none" aria-label="프리지아 요양원 소개 영상"
      onVolumeChange={event => setMuted(event.currentTarget.muted)}
      src="/night-garden.mp4?v=late-night-serenade" poster="/night-garden.jpg"
      onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}/>
    {!compact && <a href="#hero" aria-label="프리지아 소개로 이동"><Icon name="arrow"/></a>}
    <div className={styles.controls}>
      <button type="button" aria-label={playing ? '배경 영상 일시정지' : '배경 영상 재생'}
        onClick={() => {
          paused.current = playing;
          if (playing) video.current?.pause();
          else void video.current?.play().catch(() => {});
        }}>
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d={playing ? 'M6 5h4v14H6zM14 5h4v14h-4z' : 'M7 4v16l13-8z'}/>
        </svg>
      </button>
      <button type="button" className={styles.sound} aria-label={muted ? '소리 켜기' : '소리 끄기'}
        onClick={() => {
          const film = video.current!;
          film.muted = !film.muted;
          if (!film.muted && film.paused && !paused.current) void film.play().catch(() => {});
        }}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 9h4l5-4v14l-5-4H3z"/>
          <path d={muted ? 'm16 9 6 6m0-6-6 6' : 'M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14'}/>
        </svg>
        {muted ? '소리 켜기' : '소리 끄기'}
      </button>
      {compact && <button type="button" className={styles.close} onClick={() => dialog.current?.close()}>
        닫기 <Icon name="close"/>
      </button>}
    </div>
  </>;

  if (!compact) return <section className={styles.garden} aria-label="프리지아 요양원 소개">{player}</section>;
  return <>
    <dialog ref={dialog} className={styles.garden} aria-label="프리지아 요양원 소개"
      onClick={event => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      onClose={() => {
        dismissed.current = true;
        video.current?.pause();
      }}>
      {player}
    </dialog>
    <button type="button" className={styles.reopen} aria-haspopup="dialog" onClick={() => {
      const film = video.current!;
      paused.current = false;
      dialog.current?.showModal();
      film.currentTime = 0;
      void film.play().catch(() => {});
    }}>
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>
      영상 다시 보기
    </button>
  </>;
}
