import { Component, OnInit, inject, signal } from '@angular/core';
import { Recipe } from '@recipes/domain/recipe';
import { FeaturedCarousel } from '@recipes/presentation/featured-carousel';
import { RecipeSource } from '@recipes/presentation/recipe-list.store';
import { RecipeRow } from '@recipes/presentation/recipe-row';
import { RecipeSources } from './recipe-sources';

const FEATURED = 5;

@Component({
  selector: 'app-explore-page',
  imports: [FeaturedCarousel, RecipeRow],
  template: `
    <section class="pagina explorar">
      <h1 class="titulo">Explorar</h1>
      @if (featured().length) {
        <app-featured-carousel [recipes]="featured()" />
      }
      @for (row of rows; track row.title) {
        <app-recipe-row [title]="row.title" [params]="row.params" [source]="row.source" />
      }
    </section>
  `,
})
export class ExplorePage implements OnInit {
  private readonly sources = inject(RecipeSources);

  protected readonly featured = signal<readonly Recipe[]>([]);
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

  ngOnInit(): void {
    this.sources
      .feed('most-liked')(null)
      .then(({ recipes }) => this.featured.set(recipes.slice(0, FEATURED)))
      .catch(() => this.featured.set([]));
  }
}
