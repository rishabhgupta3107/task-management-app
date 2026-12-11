import { Injectable, signal } from '@angular/core';

export type ToastTone = 'success' | 'info' | 'error' | 'send';

export interface Toast {
  id: number;
  tone: ToastTone;
  text: string;
}

/** Immediate, quiet feedback for an action: well inside the 400ms the Doherty threshold asks for. */
@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly toasts = signal<Toast[]>([]);
  private seq = 0;

  show(text: string, tone: ToastTone = 'success', ms = 2800): void {
    const id = ++this.seq;
    this.toasts.update((list) => [...list.slice(-2), { id, tone, text }]);
    window.setTimeout(() => this.dismiss(id), ms);
  }

  dismiss(id: number): void {
    this.toasts.update((list) => list.filter((t) => t.id !== id));
  }
}
