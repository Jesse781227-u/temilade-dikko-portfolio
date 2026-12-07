/** Small typed helpers shared by every module. */

export function qs<T extends Element = HTMLElement>(
  selector: string,
  root: ParentNode = document
): T | null {
  return root.querySelector<T>(selector);
}

export function qsa<T extends Element = HTMLElement>(
  selector: string,
  root: ParentNode = document
): T[] {
  return Array.from(root.querySelectorAll<T>(selector));
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** "7" → "07". Used for every timecode on the page. */
export function pad(value: number, length = 2): string {
  return String(Math.floor(value)).padStart(length, '0');
}

export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointerQuery = window.matchMedia('(pointer: fine)');

export function prefersReducedMotion(): boolean {
  return reducedMotionQuery.matches;
}

export function hasFinePointer(): boolean {
  return finePointerQuery.matches;
}
