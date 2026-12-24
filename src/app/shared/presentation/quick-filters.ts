import {
  Component,
  ElementRef,
  afterRenderEffect,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { Icon } from './icon';

export interface QuickFilter<T extends string> {
  readonly value: T;
  readonly label: string;
}

@Component({
  selector: 'app-quick-filters',
  imports: [Icon],
  template: `
    <nav class="filtros-rapidos" [attr.aria-label]="label()">
      <div #track class="filtros-rapidos-pista" (scroll)="measure()">
        @for (option of options(); track option.value) {
          <button
            type="button"
            class="filtro-rapido"
            [class.activo]="selected() === option.value"
            [attr.aria-pressed]="selected() === option.value"
            (click)="chosen.emit(option.value)"
          >
            {{ option.label }}
          </button>
        }
      </div>
      @if (canAdvance()) {
        <button
          type="button"
          class="filtros-rapidos-siguiente"
          aria-label="Ver más opciones"
          (click)="advance()"
        >
          <app-icon name="chevron" [small]="true" />
        </button>
      }
    </nav>
  `,
})
export class QuickFilters<T extends string> {
  readonly label = input.required<string>();
  readonly options = input.required<readonly QuickFilter<T>[]>();
  readonly selected = input.required<T>();
  readonly chosen = output<T>();

  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');
  protected readonly canAdvance = signal(false);

  constructor() {
    afterRenderEffect(() => {
      this.options();
      this.measure();
    });
  }

  protected measure(): void {
    const track = this.track().nativeElement;
    this.canAdvance.set(track.scrollLeft + track.clientWidth < track.scrollWidth - 4);
  }

  protected advance(): void {
    const track = this.track().nativeElement;
    track.scrollBy({ left: track.clientWidth * 0.7, behavior: 'smooth' });
  }
}
