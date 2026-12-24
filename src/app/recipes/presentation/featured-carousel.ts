import { Component, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Recipe } from '../domain/recipe';
import { GenericCover } from './generic-cover';
import { KIND_LABELS } from './recipe-labels';

@Component({
  selector: 'app-featured-carousel',
  imports: [RouterLink, GenericCover],
  template: `
    <section class="carrusel" aria-label="Destacadas">
      <div #pista class="carrusel-pista" (scroll)="follow(pista)">
        @for (recipe of recipes(); track recipe.id) {
          <a class="carrusel-diapositiva" [routerLink]="['/recipes', recipe.id]">
            @if (recipe.content.photoUrls[0]; as cover) {
              <img class="carrusel-imagen" [src]="cover" alt="" />
            } @else {
              <app-generic-cover class="carrusel-imagen" [kind]="recipe.content.kind" />
            }
            <span class="carrusel-texto">
              <span class="carrusel-tipo">{{ kindLabels[recipe.content.kind] }}</span>
              <span class="carrusel-titulo">{{ recipe.content.title }}</span>
              <span class="carrusel-autor">&#64;{{ recipe.author.username }}</span>
            </span>
          </a>
        }
      </div>
      <div class="carrusel-puntos">
        @for (recipe of recipes(); track recipe.id; let index = $index) {
          <button
            type="button"
            class="carrusel-punto"
            [class.activo]="index === current()"
            [attr.aria-label]="'Ver destacada ' + (index + 1)"
            [attr.aria-current]="index === current()"
            (click)="show(pista, index)"
          ></button>
        }
      </div>
    </section>
  `,
})
export class FeaturedCarousel {
  readonly recipes = input.required<readonly Recipe[]>();

  protected readonly current = signal(0);
  protected readonly kindLabels = KIND_LABELS;

  protected follow(track: HTMLElement): void {
    this.current.set(Math.round(track.scrollLeft / track.clientWidth));
  }

  protected show(track: HTMLElement, index: number): void {
    track.scrollTo({ left: index * track.clientWidth, behavior: 'smooth' });
  }
}
