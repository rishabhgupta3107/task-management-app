import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';

/**
 * Privacy policy and terms. The copy below is a placeholder that says so plainly:
 * the agency running HELM replaces it with its own reviewed text before launch.
 */
@Component({
  selector: 'app-legal',
  template: `
    <div class="legal">
      <header class="legal-top">
        <app-brand></app-brand>
        <app-theme-toggle></app-theme-toggle>
      </header>

      <article class="legal-doc card wipe" *ngIf="doc() as d">
        <h1>{{ d === 'privacy' ? 'Privacy policy' : 'Terms of service' }}</h1>
        <p class="legal-note">
          <mat-icon aria-hidden="true">edit_note</mat-icon>
          Placeholder text. Replace this page with your agency's reviewed
          {{ d === 'privacy' ? 'privacy policy' : 'terms' }} before going live.
        </p>

        <ng-container *ngIf="d === 'privacy'; else terms">
          <h2>What HELM stores</h2>
          <p>
            Your account (name, username, email, date of birth, avatar, timezone), the tasks,
            clients, dashboards and metric data your team enters, and a sign-in token kept in
            this browser's local storage.
          </p>
          <h2>Who sees it</h2>
          <p>
            People in your agency, by role. A client sees a dashboard only through a share link
            your team turns on, and the link stops working when it is turned off.
          </p>
          <h2>Contact</h2>
          <p>Questions about your data go to the agency that invited you.</p>
        </ng-container>

        <ng-template #terms>
          <h2>Using HELM</h2>
          <p>
            HELM is provided by your agency for running client work. Keep your password to
            yourself and only push data you are allowed to share with the client it belongs to.
          </p>
          <h2>Share links</h2>
          <p>Anyone with a share link can view that dashboard. Turn sharing off to revoke it.</p>
        </ng-template>

        <footer class="legal-foot">
          <a class="ink-link" routerLink="/login">Back to sign in</a>
          <a class="ink-link" [routerLink]="['/legal', d === 'privacy' ? 'terms' : 'privacy']">
            {{ d === 'privacy' ? 'Terms of service' : 'Privacy policy' }}
          </a>
        </footer>
      </article>
    </div>
  `,
  styles: [
    `
      .legal {
        min-height: 100dvh;
        padding: var(--sp-6) var(--sp-4) var(--sp-16);
      }
      .legal-top {
        max-width: 720px;
        margin: 0 auto var(--sp-8);
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .legal-doc {
        max-width: 720px;
        margin: 0 auto;
        padding: var(--sp-10) var(--sp-8);
      }
      h1 {
        font-size: var(--t-3xl);
        margin-bottom: var(--sp-4);
      }
      h2 {
        font-size: var(--t-xl);
        margin: var(--sp-8) 0 var(--sp-2);
      }
      p {
        color: var(--text-muted);
        max-width: 62ch;
      }
      .legal-note {
        display: flex;
        gap: var(--sp-2);
        align-items: flex-start;
        padding: var(--sp-3) var(--sp-4);
        border-radius: var(--r-md);
        background: var(--accent-soft);
        color: var(--text);
        font-size: var(--t-sm);
      }
      .legal-note mat-icon {
        color: var(--accent-text);
        font-size: 20px;
        width: 20px;
        height: 20px;
      }
      .legal-foot {
        display: flex;
        gap: var(--sp-6);
        margin-top: var(--sp-10);
        padding-top: var(--sp-6);
        border-top: 1px solid var(--border);
        font-size: var(--t-sm);
      }
      @media (max-width: 600px) {
        .legal-doc {
          padding: var(--sp-8) var(--sp-5);
        }
      }
    `,
  ],
})
export class LegalComponent {
  private route = inject(ActivatedRoute);
  readonly doc = toSignal(
    this.route.paramMap.pipe(map((p) => (p.get('doc') === 'terms' ? 'terms' : 'privacy'))),
  );
}
