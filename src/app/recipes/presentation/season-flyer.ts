import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrentSeason } from '@shared/presentation/current-season';
import { SeasonRecipes } from '../application/season-recipes.use-case';
import { Recipe } from '../domain/recipe';

@Component({
  selector: 'app-season-flyer',
  imports: [RouterLink],
  template: `
    @if (season; as season) {
      <a class="flyer-temporada" routerLink="/recipes/temporada">
        <img class="muerdago" src="temporada/muerdago.svg" alt="" />
        <p class="flyer-fecha">{{ season.flyer.until }}</p>
        <h2 class="flyer-titulo">{{ season.flyer.title }}</h2>
        <p class="flyer-texto">{{ season.flyer.text }}</p>
        @if (recipes().length) {
          <div class="flyer-fotos">
            @for (recipe of recipes().slice(0, 4); track recipe.id) {
              <img
                [src]="recipe.content.photoUrls[0] ?? 'sin-foto.svg'"
                [alt]="recipe.content.title"
              />
            }
          </div>
        }
        <span class="flyer-boton">
          {{ recipes().length ? 'Ver las ' + recipes().length + ' recetas' : 'Ver las recetas' }}
        </span>
      </a>
    }
  `,
})
export class SeasonFlyer implements OnInit {
  private readonly seasonRecipes = inject(SeasonRecipes);
  protected readonly season = inject(CurrentSeason).season;
  protected readonly recipes = signal<Recipe[]>([]);

  async ngOnInit(): Promise<void> {
    if (this.season) {
      this.recipes.set(await this.seasonRecipes.execute(this.season).catch(() => []));
    }
  }
}
