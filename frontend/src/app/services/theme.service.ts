import { Injectable, signal } from '@angular/core';
import { reducedMotion } from './fx';

export type Theme = 'dark' | 'light';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private readonly storageKey = 'helm-theme';
  readonly theme = signal<Theme>(this.readInitial());

  constructor() {
    this.apply(this.theme());
  }

  toggle(origin?: { x: number; y: number }): void {
    this.set(this.theme() === 'dark' ? 'light' : 'dark', origin);
  }

  /**
   * Switches theme. With an origin and View Transitions available, the new theme pours out of the origin in a widening circle (the liquid wipe); otherwise it switches at once.
   */
  set(theme: Theme, origin?: { x: number; y: number }): void {
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> } };
    const commit = () => {
      this.theme.set(theme);
      this.apply(theme);
    };
    try {
      localStorage.setItem(this.storageKey, theme);
    } catch {
      /* ignore storage failures */
    }
    if (!origin || !doc.startViewTransition || reducedMotion()) {
      commit();
      return;
    }
    const root = document.documentElement;
    root.dataset['vt'] = 'theme';
    const vt = doc.startViewTransition(commit);
    const r = Math.hypot(Math.max(origin.x, innerWidth - origin.x), Math.max(origin.y, innerHeight - origin.y));
    vt.ready
      .then(() =>
        root.animate(
          { clipPath: [`circle(0px at ${origin.x}px ${origin.y}px)`, `circle(${r}px at ${origin.x}px ${origin.y}px)`] },
          { duration: 620, easing: 'cubic-bezier(0.24, 1, 0.4, 1)', pseudoElement: '::view-transition-new(root)' }
        )
      )
      .catch(() => undefined);
    vt.finished.finally(() => delete root.dataset['vt']);
  }

  private apply(theme: Theme): void {
    document.documentElement.setAttribute('data-theme', theme);
  }

  private readInitial(): Theme {
    try {
      const stored = localStorage.getItem(this.storageKey) as Theme | null;
      if (stored === 'dark' || stored === 'light') {
        return stored;
      }
    } catch {
      /* ignore */
    }
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
}
