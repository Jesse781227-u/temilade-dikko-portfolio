import { qs, qsa } from '../lib/dom';

/** Clip tiles loop silently while on screen; tapping opens the full film with sound from that point. */
export function initMedia(): void {
  const tiles = qsa<HTMLButtonElement>('[data-start]');
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const v = e.target.querySelector('video');
      if (!v) continue;
      if (e.isIntersecting) void v.play().catch(() => {});
      else v.pause();
    }
  }, { threshold: 0.4 });

  for (const tile of tiles) {
    const v = tile.querySelector('video');
    const start = Number(tile.dataset.start ?? '0');
    if (v) {
      // media-fragment end isn't honoured by `loop`, so loop the 6 s window by hand
      if (tile.dataset.window) v.addEventListener('timeupdate', () => { if (v.currentTime >= start + 6) v.currentTime = start; });
      io.observe(tile);
    }
    tile.addEventListener('click', () => open(tile.dataset.src ?? '', start));
  }

  const player = qs<HTMLElement>('#player');
  const video = qs<HTMLVideoElement>('#playerVideo');
  const close = qs<HTMLButtonElement>('#playerClose');
  const open = (src: string, at: number): void => {
    if (!player || !video) return;
    player.hidden = false;
    if (video.getAttribute('src') !== src) { video.setAttribute('src', src); video.load(); }
    const go = (): void => { video.currentTime = at; void video.play().catch(() => {}); };
    if (video.readyState >= 1) go(); else { video.preload = 'auto'; video.addEventListener('loadedmetadata', go, { once: true }); video.load(); }
    close?.focus();
  };
  const shut = (): void => { if (!player || !video) return; video.pause(); player.hidden = true; };
  close?.addEventListener('click', shut);
  player?.addEventListener('click', (e) => { if (e.target === player) shut(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') shut(); });

  // burger
  const burger = qs<HTMLButtonElement>('#burger');
  const nav = qs<HTMLElement>('#nav');
  burger?.addEventListener('click', () => {
    const on = burger.getAttribute('aria-expanded') !== 'true';
    burger.setAttribute('aria-expanded', String(on));
    nav?.classList.toggle('is-open', on);
  });
  nav?.addEventListener('click', () => { burger?.setAttribute('aria-expanded', 'false'); nav.classList.remove('is-open'); });

  // contact form → WhatsApp
  const form = qs<HTMLFormElement>('#waForm');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = new FormData(form);
    const text = `Hi Temilade, I'm ${String(d.get('name') ?? '')}. I need ${String(d.get('msg') ?? '')}.`;
    window.open(`https://wa.me/2347010828152?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  });
}
