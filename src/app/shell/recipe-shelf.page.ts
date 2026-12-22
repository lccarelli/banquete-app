import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RecipeWall } from '@recipes/presentation/recipe-wall';
import { RecipeSources } from './recipe-sources';

export type Shelf = 'mine' | 'saved';

const SHELVES = {
  mine: { title: 'Mis publicaciones', empty: 'Todavía no publicaste nada.' },
  saved: {
    title: 'Guardadas',
    empty:
      'Todavía no guardaste ninguna publicación. Tocá el marcador en cualquiera para encontrarla acá.',
  },
} as const;

@Component({
  selector: 'app-recipe-shelf-page',
  imports: [RouterLink, RecipeWall],
  template: `
    <section class="pagina-ancha">
      <a class="enlace" routerLink="/account">← Volver</a>
      <h1 class="titulo">{{ texts().title }}</h1>
      <app-recipe-wall [source]="source()" [emptyMessage]="texts().empty" />
    </section>
  `,
})
export class RecipeShelfPage {
  private readonly sources = inject(RecipeSources);

  readonly shelf = input.required<Shelf>();

  protected readonly texts = computed(() => SHELVES[this.shelf()]);
  protected readonly source = computed(() =>
    this.shelf() === 'mine' ? this.sources.mine() : this.sources.saved(),
  );
}
