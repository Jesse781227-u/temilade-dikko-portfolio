import { qs } from '../lib/dom';

export function initHeader(): void {
  const head = qs<HTMLElement>('#siteHead');
  if (!head) return;

  let queued = false;
  const update = (): void => {
    queued = false;
    head.classList.toggle('is-stuck', window.scrollY > 16);
  };

  window.addEventListener(
    'scroll',
    () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(update);
    },
    { passive: true }
  );

  update();
}
