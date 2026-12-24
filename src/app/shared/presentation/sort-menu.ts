import { Component, ElementRef, inject, input, output, signal } from '@angular/core';
import { Icon, IconName } from './icon';

export interface SortOption<T extends string> {
  readonly value: T;
  readonly label: string;
  readonly icon: IconName;
}

@Component({
  selector: 'app-sort-menu',
  imports: [Icon],
  host: {
    class: 'menu-orden',
    '(document:click)': 'closeWhenOutside($event)',
    '(document:keydown.escape)': 'open.set(false)',
  },
  template: `
    <button
      type="button"
      class="menu-orden-boton"
      [class.abierto]="open()"
      [attr.aria-label]="label()"
      [attr.aria-expanded]="open()"
      (click)="open.set(!open())"
    >
      <app-icon name="sort" />
    </button>
    @if (open()) {
      <div class="menu-orden-panel" role="menu" [attr.aria-label]="label()">
        <p class="menu-orden-titulo">{{ label() }}</p>
        @for (option of options(); track option.value) {
          <button
            type="button"
            role="menuitemradio"
            class="menu-orden-opcion"
            [attr.aria-checked]="selected() === option.value"
            (click)="choose(option.value)"
          >
            <span class="menu-orden-tilde">
              @if (selected() === option.value) {
                <app-icon name="check" [small]="true" />
              }
            </span>
            <app-icon [name]="option.icon" [small]="true" />
            {{ option.label }}
          </button>
        }
      </div>
    }
  `,
})
export class SortMenu<T extends string> {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly label = input.required<string>();
  readonly options = input.required<readonly SortOption<T>[]>();
  readonly selected = input.required<T>();
  readonly chosen = output<T>();

  protected readonly open = signal(false);

  protected choose(value: T): void {
    this.open.set(false);
    this.chosen.emit(value);
  }

  protected closeWhenOutside(event: Event): void {
    if (!this.host.nativeElement.contains(event.target as Node)) {
      this.open.set(false);
    }
  }
}
