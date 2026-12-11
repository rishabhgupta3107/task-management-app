import { Component, ElementRef, OnInit, ViewChild, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../auth.service';
import { TeamService } from '../services/team.service';
import { ManagerOption } from '../models/user-profile';
import { ToastService } from '../services/toast.service';
import { retrigger } from '../services/fx';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['../login/login.component.css', './register.component.css'],
})
export class RegisterComponent implements OnInit {
  registerForm: FormGroup;
  errorMessage = '';
  submitting = false;
  managers: ManagerOption[] = [];
  /** 0 to 1: how far the password is past the 8-character minimum, for the meter under it. */
  readonly strength = signal(0);

  @ViewChild('formCard') formCard?: ElementRef<HTMLElement>;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private teamService: TeamService,
    private router: Router,
    private toast: ToastService
  ) {
    this.registerForm = this.fb.group({
      fullName: ['', [Validators.maxLength(100)]],
      username: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]],
      email: ['', [Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(72)]],
      dob: [null],
      managerUsername: [null],
    });
    this.registerForm.controls['password'].valueChanges.subscribe((v: string) => {
      const p = v || '';
      const variety = [/[a-z]/, /[A-Z]/, /\d/, /[^\w]/].filter((r) => r.test(p)).length;
      this.strength.set(Math.min(1, (Math.min(p.length, 16) / 16) * 0.6 + (variety / 4) * 0.4));
    });
  }

  ngOnInit(): void {
    this.teamService.managers().subscribe({
      next: (m) => (this.managers = m),
      error: () => (this.managers = []),
    });
  }

  onSubmit(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      retrigger(this.formCard?.nativeElement, 'shake', 450);
      return;
    }

    this.submitting = true;
    this.errorMessage = '';
    const v = this.registerForm.value;

    this.authService
      .register({
        username: v.username,
        password: v.password,
        fullName: v.fullName || undefined,
        email: v.email || undefined,
        dob: v.dob ? this.toIso(v.dob) : undefined,
        managerUsername: v.managerUsername || undefined,
      })
      .subscribe({
        next: () => {
          this.toast.show('Account created. Sign in to continue.');
          this.router.navigate(['/login']);
        },
        error: (error) => {
          this.submitting = false;
          this.errorMessage =
            error.status === 409
              ? 'That username is already taken.'
              : 'Registration failed. Please try again.';
          retrigger(this.formCard?.nativeElement, 'shake', 450);
        },
      });
  }

  private toIso(date: Date | string): string {
    const d = new Date(date);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }
}
