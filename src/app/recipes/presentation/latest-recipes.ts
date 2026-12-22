import { Component, OnInit, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '@shared/presentation/icon';
import { RelativeDatePipe } from '@shared/presentation/relative-date.pipe';
import { Recipe } from '../domain/recipe';
import { GenericCover } from './generic-cover';
import { RecipeSource } from './recipe-list.store';
import { KIND_LABELS } from './recipe-labels';

const LATEST = 3;

@Component({
  selector: 'app-latest-recipes',
  imports: [RouterLink, Icon, RelativeDatePipe, GenericCover],
  template: `
    @if (recipes().length) {
      <h2 class="pestana">{{ title() }}</h2>
      <div class="ultimas">
        @for (recipe of recipes(); track recipe.id) {
          <article class="ultima">
            <a class="ultima-cabecera" [routerLink]="['/recipes', recipe.id]">
              @if (recipe.content.photoUrls[0]; as cover) {
                <img class="ultima-imagen" [src]="cover" alt="" />
              } @else {
                <app-generic-cover [kind]="recipe.content.kind" [small]="true" />
              }
              <span class="ultima-texto">
                <span class="pin-tipo">{{ kindLabels[recipe.content.kind] }}</span>
                <span class="ultima-titulo">{{ recipe.content.title }}</span>
                <span class="meta">{{ recipe.content.publishedAt | relativeDate }}</span>
                <span class="metricas">
                  <span class="metrica" [attr.aria-label]="recipe.likes.count + ' me gusta'">
                    <app-icon name="heart" [small]="true" />
                    <span aria-hidden="true">{{ recipe.likes.count }}</span>
                  </span>
                  <span class="metrica" [attr.aria-label]="recipe.commentCount + ' comentarios'">
                    <app-icon name="comment" [small]="true" />
                    <span aria-hidden="true">{{ recipe.commentCount }}</span>
                  </span>
                </span>
              </span>
            </a>
          </article>
        }
      </div>
    }
  `,
})
export class LatestRecipes implements OnInit {
  readonly title = input.required<string>();
  readonly source = input.required<RecipeSource>();

  protected readonly recipes = signal<readonly Recipe[]>([]);
  protected readonly kindLabels = KIND_LABELS;

  ngOnInit(): void {
    this.source()(null)
      .then(({ recipes }) => this.recipes.set(recipes.slice(0, LATEST)))
      .catch(() => this.recipes.set([]));
  }
}
