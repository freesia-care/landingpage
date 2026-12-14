'use client';

import { useEffect } from 'react';

export default function PageMotion() {
  useEffect(() => {
    if (!('IntersectionObserver' in window) || !Element.prototype.animate) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const targets = document.querySelectorAll<HTMLElement>('[data-reveal]');
    const intro = new WeakSet<Element>();
    const playing = new Map<Element, Animation[]>();
    const ease = 'cubic-bezier(.2,.72,.22,1)';

    function stop(target: Element) {
      playing.get(target)?.forEach(animation => animation.cancel());
      playing.delete(target);
    }

    // Observe the stationary block, not its moving lines. Re-arm only after a full exit.
    const observer = new IntersectionObserver(entries => {
      let stagger = 0;
      for (const entry of entries) {
        const target = entry.target;
        if (!entry.isIntersecting) {
          stop(target);
          continue;
        }
        if (motion.matches || target.matches(':focus-within')) continue;
        if (intro.delete(target)) continue;
        const title = target.getAttribute('data-reveal') === 'title';
        const delay = Math.min(stagger++ * 65, 195);
        const parts = title ? Array.from(target.children) : [target];
        const animations = parts.map((part, index) => part.animate(
          title ? [
            { opacity: 0, clipPath: 'inset(0 0 100% 0)', transform: 'translateY(.55em)' },
            { opacity: 1, clipPath: 'inset(-8% -4% -8% -4%)', transform: 'translateY(0)' },
          ] : [
            { opacity: 0, filter: 'blur(3px)' },
            { opacity: 1, filter: 'blur(0)' },
          ],
          { duration: title ? 1000 : 780, delay: delay + index * 135, easing: ease, fill: 'backwards' },
        ));
        playing.set(target, animations);
      }
    });

    function update() {
      observer.disconnect();
      targets.forEach(target => {
        stop(target);
        // Keep the CSS intro on initial load. Use timed reveals for later visits
        // instead of binding text visibility to the current scroll position.
        if (target.hasAttribute('data-intro')) {
          const rect = target.getBoundingClientRect();
          if (rect.top < innerHeight && rect.bottom > 0) intro.add(target);
        } else {
          target.style.animation = 'none';
        }
        if (!motion.matches) observer.observe(target);
      });
    }
    function showFocused(event: FocusEvent) {
      if (event.target instanceof Element) {
        const target = event.target.closest('[data-reveal]');
        if (target) stop(target);
      }
    }
    update();
    motion.addEventListener('change', update);
    document.addEventListener('focusin', showFocused);
    return () => {
      observer.disconnect();
      targets.forEach(target => {
        stop(target);
        target.style.removeProperty('animation');
      });
      document.removeEventListener('focusin', showFocused);
      motion.removeEventListener('change', update);
    };
  }, []);
  return null;
}
