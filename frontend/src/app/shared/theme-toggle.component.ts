import { Component } from '@angular/core';
import { ThemeService } from '../services/theme.service';

/** Sun and moon crossfade with blur; the new theme pours out from the button. */
@Component({
  selector: 'app-theme-toggle',
  template: `
    <button type="button" class="btn btn-quiet btn-icon theme-toggle" (click)="toggle($event)"
            [attr.aria-label]="theme.theme() === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'"
            [attr.title]="'Theme (T)'">
      <span class="swap">
        <mat-icon class="a" [class.is-off]="theme.theme() === 'dark'">light_mode</mat-icon>
        <mat-icon class="b" [class.is-off]="!(theme.theme() === 'dark')">dark_mode</mat-icon>
      </span>
    </button>
  `,
  styles: [`:host { display: inline-flex; } .theme-toggle { color: var(--text-muted); } .theme-toggle:hover { color: var(--text); }`],
})
export class ThemeToggleComponent {
  constructor(public theme: ThemeService) {}

  toggle(event: MouseEvent): void {
    const r = (event.currentTarget as HTMLElement).getBoundingClientRect();
    this.theme.toggle({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
  }
}
