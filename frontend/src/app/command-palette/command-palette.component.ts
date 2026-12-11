import { Component, ElementRef, HostListener, NgZone, ViewChild, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../auth.service';
import { ThemeService } from '../services/theme.service';
import { retrigger } from '../services/fx';

interface Command {
  id: string;
  label: string;
  /** Keys, one keycap each: ['G', 'F'] is the chord G then F. */
  keys: string[];
  icon: string;
  group: 'Create' | 'Go to' | 'Settings';
  keywords: string;
  run: () => void;
  when?: () => boolean;
}

interface Group {
  name: string;
  items: { cmd: Command; index: number }[];
}

/**
 * ⌘K opens the palette. Single keys work anywhere outside a text field:
 * C new task, T theme, ? the shortcut sheet, and G followed by a letter to go somewhere.
 * Pressing G shows a small chord menu so the next key never has to be remembered.
 */
@Component({
  selector: 'app-command-palette',
  templateUrl: './command-palette.component.html',
  styleUrls: ['./command-palette.component.css'],
})
export class CommandPaletteComponent {
  open = signal(false);
  query = signal('');
  activeIndex = signal(0);
  /** The G chord is waiting for its second key. */
  chord = signal(false);
  /** The palette is showing every shortcut (opened with ?). */
  sheet = signal(false);

  @ViewChild('cpList') cpList?: ElementRef<HTMLElement>;

  private chordTimer = 0;

  private readonly commands: Command[] = [
    {
      id: 'new',
      label: 'New task',
      keys: ['C'],
      icon: 'add_circle',
      group: 'Create',
      keywords: 'new create add task',
      run: () => this.go(['/app/board'], { new: '1' }),
      when: () => this.auth.isLoggedIn(),
    },
    {
      id: 'focus',
      label: 'Focus',
      keys: ['G', 'F'],
      icon: 'bolt',
      group: 'Go to',
      keywords: 'focus today next urgent what to do',
      run: () => this.go(['/app/focus']),
      when: () => this.auth.isLoggedIn(),
    },
    {
      id: 'board',
      label: 'Board',
      keys: ['G', 'B'],
      icon: 'view_kanban',
      group: 'Go to',
      keywords: 'board tasks kanban list',
      run: () => this.go(['/app/board']),
      when: () => this.auth.isLoggedIn(),
    },
    {
      id: 'clients',
      label: 'Clients',
      keys: ['G', 'C'],
      icon: 'apartment',
      group: 'Go to',
      keywords: 'clients dashboards agency reporting accounts',
      run: () => this.go(['/app/clients']),
      when: () => this.auth.isLoggedIn(),
    },
    {
      id: 'analytics',
      label: 'Analytics',
      keys: ['G', 'A'],
      icon: 'insights',
      group: 'Go to',
      keywords: 'analytics charts metrics stats insights',
      run: () => this.go(['/app/analytics']),
      when: () => this.auth.isLoggedIn(),
    },
    {
      id: 'profile',
      label: 'Profile',
      keys: ['G', 'P'],
      icon: 'person',
      group: 'Go to',
      keywords: 'profile account me settings avatar',
      run: () => this.go(['/app/profile']),
      when: () => this.auth.isLoggedIn(),
    },
    {
      id: 'landing',
      label: 'Landing page',
      keys: [],
      icon: 'home',
      group: 'Go to',
      keywords: 'landing welcome home marketing',
      run: () => this.go(['/welcome']),
    },
    {
      id: 'theme',
      label: 'Switch light or dark',
      keys: ['T'],
      icon: 'contrast',
      group: 'Settings',
      keywords: 'theme dark light mode toggle appearance',
      run: () => this.theme.toggle({ x: innerWidth / 2, y: innerHeight / 2 }),
    },
    {
      id: 'shortcuts',
      label: 'Keyboard shortcuts',
      keys: ['?'],
      icon: 'keyboard',
      group: 'Settings',
      keywords: 'keyboard shortcuts keys help hotkeys',
      run: () => this.openSheet(),
    },
    {
      id: 'logout',
      label: 'Sign out',
      keys: [],
      icon: 'logout',
      group: 'Settings',
      keywords: 'sign out logout exit leave',
      run: () => this.auth.logout(),
      when: () => this.auth.isLoggedIn(),
    },
  ];

  constructor(
    private router: Router,
    private theme: ThemeService,
    private auth: AuthService,
    private zone: NgZone
  ) {}

  get results(): Command[] {
    const q = this.query().trim().toLowerCase();
    return this.commands
      .filter((c) => (c.when ? c.when() : true))
      .filter((c) => !q || c.label.toLowerCase().includes(q) || c.keywords.includes(q));
  }

  /** Results grouped by what they do, keeping one running index for the keyboard. */
  get groups(): Group[] {
    const out: Group[] = [];
    this.results.forEach((cmd, index) => {
      let g = out.find((x) => x.name === cmd.group);
      if (!g) out.push((g = { name: cmd.group, items: [] }));
      g.items.push({ cmd, index });
    });
    return out;
  }

  /** The chord menu lists where G can take you. */
  get chordTargets(): Command[] {
    return this.results.filter((c) => c.keys[0] === 'G' && c.keys.length === 2);
  }

  @HostListener('document:keydown', ['$event'])
  onKeydown(event: KeyboardEvent): void {
    const isToggle = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k';
    if (isToggle) {
      event.preventDefault();
      this.toggle();
      return;
    }

    if (this.open()) {
      if (event.key === 'Escape') {
        this.close();
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        this.move(1);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        this.move(-1);
      } else if (event.key === 'Enter') {
        event.preventDefault();
        this.runActive();
      }
      return;
    }

    if (event.metaKey || event.ctrlKey || event.altKey || this.typing(event)) return;
    this.singleKey(event);
  }

  toggle(): void {
    this.open() ? this.close() : this.openPalette();
  }

  openPalette(): void {
    this.endChord();
    this.sheet.set(false);
    this.query.set('');
    this.activeIndex.set(0);
    this.open.set(true);
  }

  openSheet(): void {
    this.openPalette();
    this.sheet.set(true);
  }

  close(): void {
    this.open.set(false);
    this.sheet.set(false);
  }

  onInput(value: string): void {
    this.query.set(value);
    this.sheet.set(false);
    this.activeIndex.set(0);
  }

  select(cmd: Command): void {
    this.close();
    cmd.run();
  }

  private singleKey(event: KeyboardEvent): void {
    const key = event.key.length === 1 ? event.key.toUpperCase() : event.key;
    const loggedIn = this.auth.isLoggedIn();

    if (this.chord()) {
      const target = this.chordTargets.find((c) => c.keys[1] === key);
      this.endChord();
      if (target) {
        event.preventDefault();
        target.run();
      }
      return;
    }

    if (key === 'G' && loggedIn) {
      event.preventDefault();
      this.chord.set(true);
      this.zone.runOutsideAngular(() => {
        this.chordTimer = window.setTimeout(() => this.zone.run(() => this.endChord()), 3000);
      });
    } else if (key === 'C' && loggedIn) {
      event.preventDefault();
      this.go(['/app/board'], { new: '1' });
    } else if (key === 'T') {
      event.preventDefault();
      this.theme.toggle({ x: innerWidth - 80, y: 32 });
    } else if (key === '?') {
      event.preventDefault();
      this.openSheet();
    }
  }

  private endChord(): void {
    window.clearTimeout(this.chordTimer);
    this.chord.set(false);
  }

  private typing(event: KeyboardEvent): boolean {
    const t = event.target as HTMLElement | null;
    if (!t) return false;
    return (
      t.isContentEditable ||
      ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName) ||
      !!t.closest('.cdk-overlay-container')
    );
  }

  /** At either end the list stretches and springs back instead of wrapping. */
  private move(delta: number): void {
    const len = this.results.length;
    if (!len) return;
    const next = this.activeIndex() + delta;
    if (next < 0 || next >= len) {
      retrigger(this.cpList?.nativeElement, next < 0 ? 'band-down' : 'band-up', 380);
      return;
    }
    this.activeIndex.set(next);
    this.cpList?.nativeElement
      .querySelector(`[data-i="${next}"]`)
      ?.scrollIntoView({ block: 'nearest' });
  }

  private runActive(): void {
    const cmd = this.results[this.activeIndex()];
    if (cmd) this.select(cmd);
  }

  private go(path: string[], queryParams?: Record<string, string>): void {
    this.router.navigate(path, queryParams ? { queryParams } : {});
  }
}
