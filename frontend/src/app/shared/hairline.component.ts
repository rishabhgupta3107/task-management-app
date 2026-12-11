import { AfterViewInit, Component, ElementRef, Input, NgZone, OnDestroy, ViewChild } from '@angular/core';
import { reducedMotion } from '../services/fx';

/** The shape a Hairline figure registers itself with (see assets/hairline). */
interface HairlineFigure {
  name: string;
  means: string;
  range: [number, number, number];
  tour: ([number, number] | null)[] | null;
  mount: (host: { stage: HTMLElement; svg: SVGSVGElement; read: { textContent: string } }, value: number) => { set: (v: number) => void; destroy: () => void };
}

interface HairlineKernel {
  inject: (root: Document) => void;
  mk: (tag: string, attrs: Record<string, string>, parent: Element) => SVGSVGElement;
  tour: (stage: HTMLElement, stops: ([number, number] | null)[], onStop?: (i: number) => void) => { stop: () => void };
  LAP: ([number, number] | null)[];
}

type HairlineWindow = Window & { HL?: HairlineKernel; hairline?: (f: HairlineFigure) => void; __hairlineFigures?: Map<string, HairlineFigure> };

const loaded = new Map<string, Promise<void>>();

function loadScript(src: string, module = false): Promise<void> {
  if (!loaded.has(src)) {
    loaded.set(
      src,
      new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = src;
        if (module) s.type = 'module';
        s.onload = () => resolve();
        s.onerror = () => reject(new Error('Could not load ' + src));
        document.head.appendChild(s);
      })
    );
  }
  return loaded.get(src)!;
}

/**
 * Mounts an isometric Hairline figure: a line drawing that answers the pointer. The kernel and the figure are plain scripts in assets/hairline, loaded once from our own origin (CSP: script-src 'self').
 */
@Component({
  selector: 'app-hairline',
  template: `<div class="hl" #stage role="img" [attr.aria-label]="label"></div><span class="read mono" *ngIf="showRead" aria-hidden="true">{{ read }}</span>`,
  styles: [
    `
      :host { display: block; position: relative; }
      .hl { width: 100%; }
      .read { position: absolute; right: 0; bottom: 0; font-size: var(--t-xs); color: var(--text-faint); }
    `,
  ],
})
export class HairlineComponent implements AfterViewInit, OnDestroy {
  @Input() figure = 'trend';
  @Input() label = '';
  @Input() showRead = false;
  /** Plays the figure's tour once on load, so the drawing shows it answers. */
  @Input() playOnce = true;
  @ViewChild('stage') stage!: ElementRef<HTMLElement>;

  read = 'rest';
  private handle?: { destroy: () => void };
  private tourHandle?: { stop: () => void };
  private timer?: number;
  private destroyed = false;

  constructor(private zone: NgZone) {}

  ngAfterViewInit(): void {
    this.zone.runOutsideAngular(() => this.mount().catch(() => undefined));
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    window.clearTimeout(this.timer);
    this.tourHandle?.stop();
    this.handle?.destroy();
  }

  private async mount(): Promise<void> {
    const w = window as HairlineWindow;
    w.__hairlineFigures ??= new Map();
    w.hairline = (f: HairlineFigure) => w.__hairlineFigures!.set(f.name, f);
    await loadScript('assets/hairline/kernel.js');
    await loadScript(`assets/hairline/${this.figure}.js`, true);
    const fig = w.__hairlineFigures.get(this.figure);
    const HL = w.HL;
    if (!fig || !HL || this.destroyed) return;

    const stage = this.stage.nativeElement;
    HL.inject(document);
    stage.setAttribute('data-hairline', fig.name);
    stage.replaceChildren();
    const svg = HL.mk('svg', { viewBox: '0 0 400 320', 'aria-hidden': 'true' }, stage);
    const read = {
      get textContent() {
        return '';
      },
      set textContent(v: string) {
        /* the read-out lives outside the drawing */
        readOut(v);
      },
    };
    const readOut = (v: string) => this.zone.run(() => (this.read = v));
    this.handle = fig.mount({ stage, svg, read }, fig.range[1]);

    if (this.playOnce && !reducedMotion()) {
      this.timer = window.setTimeout(() => {
        if (!this.destroyed) this.tourHandle = HL.tour(stage, fig.tour || HL.LAP);
      }, 900);
    }
  }
}
