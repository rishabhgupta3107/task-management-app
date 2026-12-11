import { Component } from '@angular/core';
import { ToastService, ToastTone } from '../services/toast.service';

@Component({
  selector: 'app-toast-host',
  template: `
    <div class="toasts" role="status" aria-live="polite">
      <div class="toast glass pop-in" *ngFor="let t of toast.toasts(); trackBy: byId" [class]="'toast glass pop-in tone-' + t.tone">
        <app-send-icon *ngIf="t.tone === 'send'" [flying]="true"></app-send-icon>
        <mat-icon *ngIf="t.tone !== 'send'">{{ icon(t.tone) }}</mat-icon>
        <span>{{ t.text }}</span>
        <button type="button" class="x" (click)="toast.dismiss(t.id)" aria-label="Dismiss"><mat-icon>close</mat-icon></button>
      </div>
    </div>
  `,
  styles: [
    `
      .toasts { position: fixed; z-index: 900; left: 50%; bottom: var(--sp-6); transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; gap: var(--sp-2); pointer-events: none; width: min(92vw, 440px); }
      .toast { pointer-events: auto; display: flex; align-items: center; gap: var(--sp-3); min-height: 44px; padding: var(--sp-2) var(--sp-2) var(--sp-2) var(--sp-4); border-radius: var(--r-md); box-shadow: var(--shadow-lift); font-size: var(--t-md); color: var(--text); }
      .toast > span { flex: 1; }
      .tone-success mat-icon:first-child { color: var(--fresh); }
      .tone-error mat-icon:first-child { color: var(--danger); }
      .tone-info mat-icon:first-child { color: var(--accent-text); }
      .x { width: 32px; height: 32px; display: grid; place-items: center; border: 0; border-radius: var(--r-sm); background: transparent; color: var(--text-faint); cursor: pointer; }
      .x:hover { background: var(--bg-hover); color: var(--text); }
      .x mat-icon { font-size: 18px; width: 18px; height: 18px; }
    `,
  ],
})
export class ToastHostComponent {
  constructor(public toast: ToastService) {}

  byId = (_: number, t: { id: number }) => t.id;

  icon(tone: ToastTone): string {
    return tone === 'success' ? 'check_circle' : tone === 'error' ? 'error' : 'info';
  }
}
