import { Component, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../auth.service';
import { UserService } from '../services/user.service';
import { ConfirmService } from '../services/confirm.service';
import { UserProfile } from '../models/user-profile';

@Component({
  selector: 'app-shell',
  templateUrl: './shell.component.html',
  styleUrls: ['./shell.component.css'],
})
export class ShellComponent implements OnInit {
  profile = signal<UserProfile | null>(null);
  navOpen = signal(false);

  /** Grouped by what they're about: the agency's clients, then the team's own work. */
  readonly nav = [
    { path: '/app/clients', icon: 'apartment', label: 'Clients', keys: 'G C' },
    { path: '/app/focus', icon: 'bolt', label: 'Focus', keys: 'G F' },
    { path: '/app/board', icon: 'view_kanban', label: 'Board', keys: 'G B' },
    { path: '/app/analytics', icon: 'insights', label: 'Analytics', keys: 'G A' },
  ];

  constructor(
    private userService: UserService,
    private authService: AuthService,
    private confirmService: ConfirmService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.userService.getMe().subscribe({
      next: (p) => this.profile.set(p),
      error: () => this.profile.set(null),
    });
  }

  newTask(): void {
    this.router.navigate(['/app/board'], { queryParams: { new: '1' } });
  }

  openShortcuts(): void {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: '?' }));
  }

  openPalette(): void {
    // The global command palette listens for ⌘K on document keydown.
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true }));
  }

  logout(): void {
    this.confirmService.confirm('Sign out of HELM?', 'Sign out').subscribe((ok) => {
      if (ok) {
        this.userService.clear();
        this.authService.logout();
      }
    });
  }
}
