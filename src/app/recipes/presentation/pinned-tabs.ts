import {
  DestroyRef,
  Directive,
  ElementRef,
  Injector,
  afterNextRender,
  inject,
  input,
  signal,
} from '@angular/core';

@Directive({
  selector: '[appPinnedTabs]',
  host: { '[class.fijas]': 'pinned()' },
})
export class PinnedTabs<T> {
  private readonly bar = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly positions = new Map<T, number>();
  readonly anchor = input.required<HTMLElement>({ alias: 'appPinnedTabs' });
  protected readonly pinned = signal(false);
  private scrollArea?: Element;

  constructor() {
    const watch = () => this.pinned.set(this.bar.getBoundingClientRect().top <= this.stickyY() + 1);
    document.addEventListener('scroll', watch, { capture: true, passive: true });
    inject(DestroyRef).onDestroy(() =>
      document.removeEventListener('scroll', watch, { capture: true }),
    );
  }

  move(from: T, to: T, show: () => void): void {
    const scroller = this.scroller();
    const top = scroller.scrollTop;
    const pinTop = top + this.anchor().getBoundingClientRect().top - this.stickyY(scroller);
    this.positions.set(from, top);
    const target = this.positions.get(to) ?? Math.min(top, pinTop);
    show();
    afterNextRender(() => scroller.scrollTo({ top: target, behavior: 'instant' }), {
      injector: this.injector,
    });
  }

  private scroller(): Element {
    return (this.scrollArea ??= this.findScroller());
  }

  private findScroller(): Element {
    let element = this.bar.parentElement;
    while (element && !/auto|scroll/.test(getComputedStyle(element).overflowY)) {
      element = element.parentElement;
    }
    return element ?? document.scrollingElement ?? document.documentElement;
  }

  private stickyY(scroller = this.scroller()): number {
    const edge = scroller === document.scrollingElement ? 0 : scroller.getBoundingClientRect().top;
    return edge + Number.parseFloat(getComputedStyle(this.bar).top);
  }
}
