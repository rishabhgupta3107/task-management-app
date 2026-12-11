import { AfterViewInit, Component, ElementRef, Input, NgZone, OnDestroy } from '@angular/core';
import { reducedMotion } from '../services/fx';

/**
 * The sign-in artwork: a report sheet resting under a beam of split light.
 * Layers (rays, prism, sheet) sit at different depths and lean toward the pointer,
 * so the panel reads as an object on a desk rather than a picture of one.
 */
@Component({
  selector: 'app-art-panel',
  template: `
    <figure class="art">
      <div class="art-rays layer" style="--d: 0.35" aria-hidden="true"></div>
      <div class="art-prism layer" style="--d: 0.6" aria-hidden="true"></div>
      <div class="art-sheet layer" style="--d: 1">
        <div class="sheet-head">
          <app-brand [compact]="true" link="/welcome"></app-brand>
          <span class="sheet-title">{{ title }}</span>
          <span class="sheet-week mono">{{ week }}</span>
        </div>
        <app-hairline
          figure="trend"
          label="A weekly client report: twelve days of finished work rising toward the target line"
          [showRead]="true"
        ></app-hairline>
      </div>
      <div class="art-grain" aria-hidden="true"></div>
    </figure>
  `,
  styles: [
    `
      :host {
        display: block;
        height: 100%;
      }
      .art {
        --px: 0;
        --py: 0;
        position: relative;
        height: 100%;
        min-height: 280px;
        margin: 0;
        border-radius: var(--r-xl);
        overflow: hidden;
        background:
          radial-gradient(120% 90% at 12% 0%, var(--art-light), transparent 60%),
          linear-gradient(160deg, var(--art-bg-1), var(--art-bg-2));
        box-shadow:
          inset 0 1px 0 var(--glass-edge),
          inset 0 0 0 1px var(--border),
          var(--shadow);
        perspective: 1000px;
        isolation: isolate;
      }
      .layer {
        position: absolute;
        transform: translate3d(calc(var(--px) * var(--d) * 18px), calc(var(--py) * var(--d) * 14px), 0);
        transition: transform var(--duration-slow) var(--ease-standard);
        will-change: transform;
      }
      /* God rays fanning from the top-left corner, swaying a few degrees. */
      .art-rays {
        inset: -30%;
        background: repeating-conic-gradient(
          from 118deg at 18% 8%,
          transparent 0deg 5deg,
          var(--art-ray) 6deg 8deg,
          transparent 9deg 15deg
        );
        -webkit-mask: radial-gradient(70% 70% at 18% 8%, black, transparent 72%);
        mask: radial-gradient(70% 70% at 18% 8%, black, transparent 72%);
        animation: rays-sway 16s var(--ease-standard) infinite alternate;
        transform-origin: 18% 8%;
      }
      /* A beam split into its spectrum, crossing the desk. */
      .art-prism {
        left: -10%;
        right: -10%;
        top: 30%;
        height: 26%;
        background: linear-gradient(
          90deg,
          transparent,
          var(--accent) 22%,
          var(--fresh) 40%,
          var(--warn) 55%,
          var(--pop) 72%,
          transparent
        );
        opacity: var(--art-prism-opacity);
        filter: blur(28px);
        rotate: -14deg;
        mix-blend-mode: var(--art-blend);
      }
      /* The object: a sheet of paper with a contact shadow and a lit top edge. */
      .art-sheet {
        inset-inline: 0;
        top: 50%;
        width: min(76%, 440px);
        margin-inline: auto;
        translate: 0 -50%;
        padding: var(--sp-4) var(--sp-4) var(--sp-2);
        border-radius: var(--r-lg);
        background: var(--bg-elev);
        box-shadow:
          inset 0 1px 0 var(--glass-edge),
          var(--shadow-object);
        transform:
          translate3d(calc(var(--px) * 18px), calc(var(--py) * 14px), 40px)
          rotateY(calc(var(--px) * 7deg))
          rotateX(calc(var(--py) * -6deg))
          rotateZ(-2deg);
        animation: sheet-land var(--duration-slow) var(--ease-standard) both;
      }
      .sheet-head {
        display: flex;
        align-items: center;
        gap: var(--sp-2);
        padding-bottom: var(--sp-3);
        border-bottom: 1px solid var(--border);
        font-size: var(--t-sm);
      }
      .sheet-title {
        color: var(--text);
        font-weight: 500;
      }
      .sheet-week {
        margin-left: auto;
        color: var(--text-faint);
      }
      app-hairline {
        display: block;
        aspect-ratio: 400 / 300;
      }
      .art-grain {
        position: absolute;
        inset: 0;
        background-image: var(--grain);
        opacity: calc(var(--grain-opacity) * 2.4);
        mix-blend-mode: var(--art-blend);
        pointer-events: none;
      }
      @keyframes rays-sway {
        from {
          rotate: -3deg;
        }
        to {
          rotate: 4deg;
        }
      }
      @keyframes sheet-land {
        from {
          opacity: 0;
          scale: 0.94;
        }
      }
      @media (max-width: 860px) {
        .art-sheet {
          width: min(58%, 280px);
          padding: var(--sp-3) var(--sp-3) var(--sp-1);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .layer,
        .art-sheet {
          transition: none;
          animation: none;
        }
      }
    `,
  ],
})
export class ArtPanelComponent implements AfterViewInit, OnDestroy {
  @Input() title = 'Weekly report';

  /** ISO week number of today, so the sheet is dated like a real report. */
  readonly week = 'W' + String(isoWeek(new Date())).padStart(2, '0');

  private frame = 0;
  private off: (() => void) | null = null;

  constructor(private host: ElementRef<HTMLElement>, private zone: NgZone) {}

  ngAfterViewInit(): void {
    if (reducedMotion() || !matchMedia('(pointer: fine)').matches) return;
    const el = this.host.nativeElement.querySelector('.art') as HTMLElement;
    this.zone.runOutsideAngular(() => {
      const move = (e: PointerEvent) => {
        cancelAnimationFrame(this.frame);
        this.frame = requestAnimationFrame(() => {
          const r = el.getBoundingClientRect();
          el.style.setProperty('--px', (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
          el.style.setProperty('--py', (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
        });
      };
      const leave = () => {
        cancelAnimationFrame(this.frame);
        el.style.setProperty('--px', '0');
        el.style.setProperty('--py', '0');
      };
      window.addEventListener('pointermove', move, { passive: true });
      document.documentElement.addEventListener('pointerleave', leave);
      this.off = () => {
        window.removeEventListener('pointermove', move);
        document.documentElement.removeEventListener('pointerleave', leave);
      };
    });
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.frame);
    this.off?.();
  }
}

function isoWeek(d: Date): number {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil(((t.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}
