import { Directive, ElementRef, Input, NgZone, OnChanges, OnDestroy } from '@angular/core';
import { countTo } from '../services/fx';

/**
 * Writes a number into its element with a count-up from the previous value. `countFormat` turns the tweened number into text; the default rounds and groups.
 */
@Directive({ selector: '[countUp]' })
export class CountUpDirective implements OnChanges, OnDestroy {
  @Input() countUp: number | null | undefined = 0;
  @Input() countFormat?: (n: number) => string;
  @Input() countDuration = 900;

  private last = 0;
  private cancel?: () => void;

  constructor(private el: ElementRef<HTMLElement>, private zone: NgZone) {}

  ngOnChanges(): void {
    const to = Number(this.countUp ?? 0);
    const fmt = this.countFormat ?? ((n: number) => Math.round(n).toLocaleString());
    this.cancel?.();
    this.zone.runOutsideAngular(() => {
      this.cancel = countTo(this.el.nativeElement, this.last, to, fmt, this.countDuration);
    });
    this.last = to;
  }

  ngOnDestroy(): void {
    this.cancel?.();
  }
}
