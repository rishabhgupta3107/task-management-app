import { Component } from '@angular/core';

/** 404: the number glitches once on arrival, like a signal dropping, then holds still. */
@Component({
  selector: 'app-not-found',
  template: `
    <div class="nf">
      <header class="nf-top">
        <app-brand></app-brand>
        <app-theme-toggle></app-theme-toggle>
      </header>

      <main class="nf-body">
        <p class="nf-code" aria-hidden="true" data-text="404">404</p>
        <h1 class="nf-title">This page isn't here</h1>
        <p class="nf-msg">The link may be old, the page may have moved, or you may not have access to it.</p>
        <div class="nf-actions">
          <a class="btn btn-primary btn-lg" routerLink="/app/focus">
            <mat-icon aria-hidden="true">bolt</mat-icon>Back to the app
          </a>
          <a class="btn btn-lg" routerLink="/welcome">Landing page</a>
        </div>
      </main>
    </div>
  `,
  styles: [
    `
      .nf {
        min-height: 100dvh;
        display: flex;
        flex-direction: column;
        padding: var(--sp-6);
      }
      .nf-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .nf-body {
        margin: auto;
        max-width: 560px;
        text-align: center;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: var(--sp-4);
        padding: var(--sp-12) 0;
      }
      .nf-code {
        position: relative;
        margin: 0;
        font-family: var(--font-display);
        font-size: clamp(6rem, 20vw, 11rem);
        line-height: 0.9;
        color: var(--text);
      }
      /* Two offset copies, cobalt and bougainvillea, slice across for 900ms and then leave. */
      .nf-code::before,
      .nf-code::after {
        content: attr(data-text);
        position: absolute;
        inset: 0;
        pointer-events: none;
        opacity: 0;
      }
      .nf-code::before {
        color: var(--accent);
        animation: nf-glitch-a 900ms steps(1) 200ms both;
      }
      .nf-code::after {
        color: var(--pop);
        animation: nf-glitch-b 900ms steps(1) 200ms both;
      }
      .nf-title {
        font-size: var(--t-3xl);
      }
      .nf-msg {
        color: var(--text-muted);
        max-width: 42ch;
      }
      .nf-actions {
        display: flex;
        gap: var(--sp-3);
        flex-wrap: wrap;
        justify-content: center;
        margin-top: var(--sp-4);
      }
      @keyframes nf-glitch-a {
        0% { opacity: 0.9; clip-path: inset(10% 0 70% 0); transform: translate(-6px, 0); }
        15% { clip-path: inset(55% 0 20% 0); transform: translate(5px, 0); }
        30% { clip-path: inset(30% 0 45% 0); transform: translate(-3px, 0); }
        45% { clip-path: inset(80% 0 5% 0); transform: translate(4px, 0); }
        60% { clip-path: inset(5% 0 85% 0); transform: translate(-2px, 0); }
        75% { opacity: 0.9; clip-path: inset(45% 0 40% 0); transform: translate(2px, 0); }
        100% { opacity: 0; }
      }
      @keyframes nf-glitch-b {
        0% { opacity: 0.8; clip-path: inset(65% 0 15% 0); transform: translate(6px, 0); }
        20% { clip-path: inset(20% 0 60% 0); transform: translate(-5px, 0); }
        40% { clip-path: inset(70% 0 10% 0); transform: translate(3px, 0); }
        60% { clip-path: inset(35% 0 50% 0); transform: translate(-4px, 0); }
        80% { opacity: 0.8; clip-path: inset(0 0 90% 0); transform: translate(2px, 0); }
        100% { opacity: 0; }
      }
      @media (prefers-reduced-motion: reduce) {
        .nf-code::before,
        .nf-code::after {
          animation: none;
        }
      }
    `,
  ],
})
export class NotFoundComponent {}
