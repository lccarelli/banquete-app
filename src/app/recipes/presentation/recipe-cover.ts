import { Component, computed, input, signal } from '@angular/core';

@Component({
  selector: 'app-recipe-cover',
  host: { class: 'detalle-portada' },
  template: `
    <div class="portada-fotos" (scroll)="follow($event)">
      @for (url of photoUrls(); track url; let n = $index) {
        <img class="portada-foto" [src]="url" [alt]="n ? title() + ', foto ' + (n + 1) : title()" />
      }
    </div>
    @if (photoUrls().length > 1) {
      <span class="portada-puntos" aria-hidden="true">
        @for (url of photoUrls(); track url; let n = $index) {
          <span class="portada-punto" [class.activo]="n === current()"></span>
        }
      </span>
      <span class="texto-oculto" aria-live="polite">{{ position() }}</span>
    }
  `,
})
export class RecipeCover {
  readonly photoUrls = input.required<readonly string[]>();
  readonly title = input.required<string>();

  protected readonly current = signal(0);
  protected readonly position = computed(
    () => `Foto ${this.current() + 1} de ${this.photoUrls().length}`,
  );

  protected follow(event: Event): void {
    const strip = event.target as HTMLElement;
    this.current.set(Math.round(strip.scrollLeft / strip.clientWidth));
  }
}
