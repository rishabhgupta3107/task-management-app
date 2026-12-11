/**
 * Small motion helpers shared by the screens. Every effect here has one job (confirm, refuse, arrive) and does nothing when the reader asked for reduced motion.
 */

export function reducedMotion(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/** Re-runs a one-shot animation class on an element (pulse, shake, pop). */
export function retrigger(el: Element | null | undefined, cls: string, ms = 800): void {
  if (!el) return;
  el.classList.remove(cls);
  void (el as HTMLElement).offsetWidth;
  el.classList.add(cls);
  window.setTimeout(() => el.classList.remove(cls), ms);
}

/** A burst of confetti-like particles from an element's centre: used once, when something is finished. */
export function burst(from: Element | { x: number; y: number }, count = 14): void {
  if (reducedMotion()) return;
  let x: number;
  let y: number;
  if (from instanceof Element) {
    const r = from.getBoundingClientRect();
    x = r.left + r.width / 2;
    y = r.top + r.height / 2;
  } else {
    ({ x, y } = from);
  }
  const palette = ['--pop', '--fresh', '--accent', '--warn'];
  for (let i = 0; i < count; i++) {
    const p = document.createElement('span');
    p.className = 'fx-particle';
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
    const dist = 36 + Math.random() * 48;
    p.style.left = `${x}px`;
    p.style.top = `${y}px`;
    p.style.background = `var(${palette[i % palette.length]})`;
    p.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
    p.style.setProperty('--dy', `${Math.sin(angle) * dist - 12}px`);
    p.style.setProperty('--rot', `${Math.round(Math.random() * 360)}deg`);
    if (i % 3 === 0) p.style.borderRadius = '50%';
    p.addEventListener('animationend', () => p.remove(), { once: true });
    document.body.appendChild(p);
  }
}

/**
 * Runs a DOM update inside a View Transition so the browser morphs between the two states (an element that grows instead of being swapped). Falls back to a plain update.
 */
export function viewTransition(update: () => void, kind: 'morph' | 'page' = 'morph'): void {
  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => { finished: Promise<void> };
  };
  if (!doc.startViewTransition || reducedMotion()) {
    update();
    return;
  }
  const root = document.documentElement;
  if (kind === 'morph') root.dataset['vt'] = 'morph';
  const t = doc.startViewTransition(update);
  t.finished.finally(() => {
    if (root.dataset['vt'] === 'morph') delete root.dataset['vt'];
  });
}

/** Tweens a number into an element's text: the count-up. */
export function countTo(
  el: HTMLElement,
  from: number,
  to: number,
  format: (n: number) => string,
  duration = 900
): () => void {
  if (reducedMotion() || from === to) {
    el.textContent = format(to);
    return () => undefined;
  }
  const start = performance.now();
  let raf = 0;
  const ease = (t: number) => 1 - Math.pow(1 - t, 4);
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / duration);
    el.textContent = format(from + (to - from) * ease(t));
    if (t < 1) raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
  return () => cancelAnimationFrame(raf);
}

/**
 * Reads a colour token and resolves it to rgba. Chart.js draws oklch fine but its own colour
 * helpers (hover shades) can't parse it, so charts get plain rgba.
 */
export function cssColor(name: string, alpha?: number): string {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return resolveColor(raw, alpha);
}

export function resolveColor(raw: string, alpha?: number): string {
  if (!raw) return raw;
  const probe = document.createElement('canvas');
  probe.width = probe.height = 1;
  const ctx = probe.getContext('2d', { willReadFrequently: true });
  if (!ctx) return raw;
  ctx.fillStyle = raw;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
  return `rgba(${r}, ${g}, ${b}, ${(alpha ?? a / 255).toFixed(3)})`;
}
