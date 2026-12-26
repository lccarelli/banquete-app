import { Component, computed, input, signal } from '@angular/core';
import { RecipeContent } from '../domain/recipe';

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
    @if (credits().length) {
      <p class="portada-creditos">
        Fotos:
        @for (credit of credits(); track $index; let last = $last) {
          <a [href]="credit.source" target="_blank" rel="noopener">{{ credit.author }}</a>
          ({{ credit.license }}){{ last ? '' : ',' }}
        }
      </p>
    }
  `,
})
export class RecipeCover {
  readonly content = input.required<RecipeContent>();

  protected readonly photoUrls = computed(() => this.content().photoUrls);
  protected readonly title = computed(() => this.content().title);
  protected readonly credits = computed(() => this.content().photoCredits ?? []);

  protected readonly current = signal(0);
  protected readonly position = computed(
    () => `Foto ${this.current() + 1} de ${this.photoUrls().length}`,
  );

  protected follow(event: Event): void {
    const strip = event.target as HTMLElement;
    this.current.set(Math.round(strip.scrollLeft / strip.clientWidth));
  }
}
