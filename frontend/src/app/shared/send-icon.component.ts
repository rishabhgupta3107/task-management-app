import { Component, Input } from '@angular/core';

/**
 * A paper plane. When `flying`, it leaves on a dashed trail, vanishes past the edge and comes back in from the other side, on a loop, until the send is done.
 */
@Component({
  selector: 'app-send-icon',
  template: `
    <span class="send" [class.flying]="flying" aria-hidden="true">
      <svg class="trail" viewBox="0 0 24 24"><path d="M2 20 C8 18 10 14 13 11" /></svg>
      <svg class="plane" viewBox="0 0 24 24">
        <path d="M21.5 2.5 3 10.2l6.9 2.6m11.6-10.3-6.4 18.9-3.6-6.6m10-12.3L9.9 12.8m0 0 1.6 2" />
      </svg>
    </span>
  `,
  styles: [
    `
      :host { display: inline-flex; }
      .send { position: relative; display: inline-block; width: 18px; height: 18px; overflow: hidden; }
      svg { position: absolute; inset: 0; width: 100%; height: 100%; fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
      .trail { stroke-dasharray: 2 3; opacity: 0; }
      .flying .plane { animation: fly 1.5s var(--ease-standard) infinite; }
      .flying .trail { animation: trail 1.5s var(--ease-standard) infinite; }
      :host-context(.btn:hover) .send:not(.flying) .plane { animation: fly 1.1s var(--ease-standard) 1; }
      @keyframes fly {
        0% { transform: translate(0, 0) rotate(0); opacity: 1; }
        45% { transform: translate(22px, -22px) rotate(-8deg) scale(0.7); opacity: 0; }
        46% { transform: translate(-22px, 22px) scale(0.7); opacity: 0; }
        100% { transform: translate(0, 0) rotate(0); opacity: 1; }
      }
      @keyframes trail { 0%, 10% { opacity: 0; stroke-dashoffset: 10; } 30% { opacity: 0.8; } 50%, 100% { opacity: 0; stroke-dashoffset: 0; } }
      @media (prefers-reduced-motion: reduce) { .plane, .trail { animation: none !important; } }
    `,
  ],
})
export class SendIconComponent {
  @Input() flying = false;
}
