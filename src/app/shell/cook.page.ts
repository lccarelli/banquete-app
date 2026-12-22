import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CookProfileHeader } from '@identity/presentation/cook-profile-header';
import { RecipeWall } from '@recipes/presentation/recipe-wall';
import { RecipeSources } from './recipe-sources';

@Component({
  selector: 'app-cook-page',
  imports: [RouterLink, CookProfileHeader, RecipeWall],
  template: `
    <section class="pagina-ancha">
      <a class="enlace" routerLink="/recipes">← Volver</a>
      <app-cook-profile-header [username]="username()" />
      <h2 class="pestana">Últimas publicaciones</h2>
      <app-recipe-wall [source]="source()" emptyMessage="Todavía no publicó nada." />
    </section>
  `,
})
export class CookPage {
  private readonly sources = inject(RecipeSources);

  readonly username = input.required<string>();

  protected readonly source = computed(() => this.sources.ofCook(this.username()));
}
