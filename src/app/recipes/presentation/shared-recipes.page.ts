import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GetSharedRecipes } from '../application/get-shared-recipes.use-case';
import { MarkSharesSeen } from '../application/mark-shares-seen.use-case';
import { SharedRecipe } from '../domain/shared-recipe';
import { RecipeSource } from './recipe-list.store';
import { RecipeWall } from './recipe-wall';

@Component({
  selector: 'app-shared-recipes-page',
  imports: [RouterLink, RecipeWall],
  template: `
    <section class="pagina-ancha">
      <a class="enlace" routerLink="/account">← Volver</a>
      <h1 class="titulo">Compartidas</h1>
      <app-recipe-wall
        [source]="source"
        [shares]="shares()"
        emptyMessage="Todavía nadie te compartió una publicación. Cuando lo hagan, la vas a encontrar acá."
      />
    </section>
  `,
})
export class SharedRecipesPage {
  private readonly getSharedRecipes = inject(GetSharedRecipes);
  private readonly markSharesSeen = inject(MarkSharesSeen);

  protected readonly shares = signal<ReadonlyMap<string, SharedRecipe>>(new Map());

  protected readonly source: RecipeSource = async (after) => {
    const page = await this.getSharedRecipes.execute(after);
    this.shares.update(
      (known) =>
        new Map([...known, ...page.shares.map((share) => [share.recipe.id, share] as const)]),
    );
    if (after === null) {
      void this.markSharesSeen.execute().catch(() => undefined);
    }
    return { recipes: page.shares.map((share) => share.recipe), next: page.next };
  };
}
