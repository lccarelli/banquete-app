import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrentSeason } from '@shared/presentation/current-season';
import { SeasonRecipes } from '../application/season-recipes.use-case';
import { RecipeSource } from './recipe-list.store';
import { RecipeWall } from './recipe-wall';

@Component({
  selector: 'app-season-page',
  imports: [RouterLink, RecipeWall],
  template: `
    <section class="pagina-ancha">
      <a class="enlace" routerLink="/recipes">← Volver</a>
      @if (season; as season) {
        <header class="temporada-cabecera">
          <p class="flyer-fecha">Colección de temporada · {{ season.flyer.until }}</p>
          <h1 class="titulo">{{ season.flyer.title }}</h1>
          <p class="texto-suave">{{ season.flyer.text }}</p>
        </header>
        <app-recipe-wall
          [source]="source"
          emptyMessage="Todavía no hay recetas de esta temporada"
        />
      } @else {
        <h1 class="titulo">No hay una temporada en curso</h1>
      }
    </section>
  `,
})
export class SeasonPage {
  private readonly seasonRecipes = inject(SeasonRecipes);
  protected readonly season = inject(CurrentSeason).season;
  protected readonly source: RecipeSource = async () => ({
    recipes: this.season ? await this.seasonRecipes.execute(this.season) : [],
    next: null,
  });
}
