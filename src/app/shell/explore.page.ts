import { Component, OnInit, effect, inject, signal } from '@angular/core';
import { Icon } from '@shared/presentation/icon';
import { ScrollDirection } from '@shared/presentation/scroll-direction';
import { Recipe } from '@recipes/domain/recipe';
import { FeaturedCarousel } from '@recipes/presentation/featured-carousel';
import { RecipeSource } from '@recipes/presentation/recipe-list.store';
import { RecipeRow } from '@recipes/presentation/recipe-row';
import { ExploreResults } from './explore-results';
import { RecipeSources } from './recipe-sources';

const FEATURED = 5;

@Component({
  selector: 'app-explore-page',
  imports: [Icon, FeaturedCarousel, RecipeRow, ExploreResults],
  template: `
    <section class="pagina explorar">
      <h1 class="titulo">Explorar</h1>
      <label class="buscador">
        <app-icon name="search" />
        <input
          #campo
          class="buscador-campo"
          type="search"
          placeholder="Buscá recetas o personas"
          aria-label="Buscar recetas o personas"
          enterkeyhint="search"
          autocomplete="off"
          autocapitalize="none"
          [value]="text()"
          (input)="text.set(campo.value)"
          (focus)="typing.set(true)"
          (blur)="typing.set(false)"
          (keydown.enter)="campo.blur()"
        />
      </label>
      @if (text().trim()) {
        <app-explore-results [text]="text()" />
      } @else {
        @if (featured().length) {
          <app-featured-carousel [recipes]="featured()" />
        }
        @for (row of rows; track row.title) {
          <app-recipe-row [title]="row.title" [params]="row.params" [source]="row.source" />
        }
      }
    </section>
  `,
})
export class ExplorePage implements OnInit {
  private readonly sources = inject(RecipeSources);

  protected readonly featured = signal<readonly Recipe[]>([]);
  protected readonly text = signal('');
  protected readonly typing = signal(false);
  protected readonly rows: {
    title: string;
    params: Record<string, string>;
    source: RecipeSource;
  }[] = [
    {
      title: 'Tips de cocina',
      params: { kind: 'tip' },
      source: this.sources.feed('newest', 'tip'),
    },
    {
      title: 'Experiencias',
      params: { kind: 'experience' },
      source: this.sources.feed('newest', 'experience'),
    },
    {
      title: 'Recetas nuevas',
      params: { kind: 'recipe' },
      source: this.sources.feed('newest', 'recipe'),
    },
    {
      title: 'Lo más gustado',
      params: { order: 'most-liked' },
      source: this.sources.feed('most-liked'),
    },
  ];

  constructor() {
    const scroll = inject(ScrollDirection);
    effect((onCleanup) => {
      const searching = this.typing() ? 'typing' : this.text().trim() ? 'results' : 'off';
      scroll.searchMode(searching);
      onCleanup(() => scroll.searchMode('off'));
    });
  }

  ngOnInit(): void {
    this.sources
      .feed('most-liked')(null)
      .then(({ recipes }) => this.featured.set(recipes.slice(0, FEATURED)))
      .catch(() => this.featured.set([]));
  }
}
