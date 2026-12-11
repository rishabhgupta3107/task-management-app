import { Component, Input } from '@angular/core';

/** The HELM wordmark: a rising line drawn once in a rounded tile, then the name in the display face. */
@Component({
  selector: 'app-brand',
  template: `
    <a class="brand" [routerLink]="link" [attr.aria-label]="'HELM, ' + (link === '/welcome' ? 'home' : 'Focus')">
      <svg class="brand-mark" viewBox="0 0 24 24" aria-hidden="true">
        <rect x="1.5" y="1.5" width="21" height="21" rx="6" />
        <path class="brand-line" pathLength="1" d="M6 16.5 L10 12.5 L13 14.5 L18 8" />
      </svg>
      <span class="brand-name" *ngIf="!compact">HELM</span>
    </a>
  `,
  styles: [
    `
      .brand {
        display: inline-flex;
        align-items: center;
        gap: var(--sp-2);
        color: var(--text);
        text-decoration: none;
        border-radius: var(--r-sm);
      }
      .brand:focus-visible {
        outline: 2px solid var(--accent);
        outline-offset: 3px;
      }
      .brand-mark {
        width: 24px;
        height: 24px;
        flex: none;
      }
      .brand-mark rect {
        fill: var(--text);
      }
      .brand-line {
        fill: none;
        stroke: var(--bg);
        stroke-width: 2.2;
        stroke-linecap: round;
        stroke-linejoin: round;
        stroke-dasharray: 1;
        stroke-dashoffset: 1;
        animation: brand-draw var(--duration-slow) var(--ease-standard) 200ms forwards;
      }
      .brand:hover .brand-line {
        animation: brand-draw var(--duration-medium) var(--ease-standard) both;
      }
      .brand-name {
        font-family: var(--font-display);
        font-size: var(--t-lg);
        line-height: 1;
        letter-spacing: 0.01em;
      }
      @keyframes brand-draw {
        from {
          stroke-dashoffset: 1;
        }
        to {
          stroke-dashoffset: 0;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .brand-line,
        .brand:hover .brand-line {
          animation: none;
          stroke-dashoffset: 0;
        }
      }
    `,
  ],
})
export class BrandComponent {
  @Input() link = '/welcome';
  @Input() compact = false;
}
