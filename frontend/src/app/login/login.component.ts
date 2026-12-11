import { ChangeDetectorRef, Component, ElementRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthMethod, AuthService } from '../auth.service';
import { ToastService } from '../services/toast.service';
import { retrigger, viewTransition } from '../services/fx';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  loginForm: FormGroup;
  errorMessage = '';
  submitting = false;
  /** 'choose' shows the providers; 'form' is the username button expanded into its form. */
  mode: 'choose' | 'form' = 'choose';
  readonly lastMethod: AuthMethod | null;

  @ViewChild('formCard') formCard?: ElementRef<HTMLElement>;
  @ViewChild('submitBtn') submitBtn?: ElementRef<HTMLElement>;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private toast: ToastService,
    private cdr: ChangeDetectorRef,
    private host: ElementRef<HTMLElement>
  ) {
    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required],
    });
    this.lastMethod = this.authService.lastMethod();
  }

  provider(name: 'google' | 'apple', event: Event): void {
    if (this.authService.oauthStart(name)) return;
    retrigger(event.currentTarget as Element, 'shake', 450);
    const label = name === 'google' ? 'Google' : 'Apple';
    this.toast.show(`${label} sign-in isn't connected on this server yet. Use your username for now.`, 'info', 4200);
  }

  showForm(): void {
    this.morph('form');
    setTimeout(() => this.host.nativeElement.querySelector<HTMLInputElement>('#login-username')?.focus(), 420);
  }

  showProviders(): void {
    this.errorMessage = '';
    this.morph('choose');
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      retrigger(this.formCard?.nativeElement, 'shake', 450);
      return;
    }

    this.submitting = true;
    this.errorMessage = '';
    const { username, password } = this.loginForm.value;

    this.authService.login(username, password).subscribe({
      next: () => {
        this.authService.rememberMethod('username');
        retrigger(this.submitBtn?.nativeElement, 'pulse-pop', 520);
        this.router.navigate(['/app/focus']);
      },
      error: (error) => {
        this.submitting = false;
        this.errorMessage =
          error.status === 401
            ? 'Incorrect username or password.'
            : 'Something went wrong. Please try again later.';
        retrigger(this.formCard?.nativeElement, 'shake', 450);
      },
    });
  }

  private morph(next: 'choose' | 'form'): void {
    viewTransition(() => {
      this.mode = next;
      this.cdr.detectChanges();
    });
  }
}
