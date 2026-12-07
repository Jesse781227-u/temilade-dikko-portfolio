import { prefersReducedMotion, qsa } from '../lib/dom';

/** Anything whose top edge is above this share of the viewport counts as seen. */
const SWEEP_EDGE = 0.94;

export function initReveals(): void {
  const items = qsa<HTMLElement>('.reveal');
  if (items.length === 0) return;

  if (!('IntersectionObserver' in window) || prefersReducedMotion()) {
    for (const el of items) el.classList.add('is-in');
    return;
  }

  /**
   * Safety net: a fast scroll or an anchor jump can move a section past the
   * observer between frames. Sweep for anything already in or above the fold.
   */
  let sweeping = false;
  const sweep = (): void => {
    sweeping = false;
    if (document.hidden) return;
    const edge = window.innerHeight * SWEEP_EDGE;
    for (const el of items) {
      if (el.classList.contains('is-in')) continue;
      if (el.getBoundingClientRect().top < edge) el.classList.add('is-in');
    }
  };

  const queueSweep = (): void => {
    if (sweeping) return;
    sweeping = true;
    requestAnimationFrame(sweep);
  };

  window.addEventListener('scroll', queueSweep, { passive: true });
  window.addEventListener('resize', queueSweep);

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-in');
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
  );

  for (const el of items) observer.observe(el);

  sweep();
}
