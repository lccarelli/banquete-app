import { Component, OnInit, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Recipe } from '../domain/recipe';
import { GenericCover } from './generic-cover';
import { RecipeSource } from './recipe-list.store';

const ROW_SIZE = 10;

@Component({
  selector: 'app-recipe-row',
  imports: [RouterLink, GenericCover],
  template: `
    <section class="fila" [attr.aria-label]="title()">
      <header class="fila-encabezado">
        <h2 class="fila-titulo">{{ title() }}</h2>
        <a class="fila-ver" routerLink="/recipes" [queryParams]="params()">Ver todo</a>
      </header>
      <div class="fila-pista">
        @for (recipe of recipes(); track recipe.id) {
          <a class="fila-tarjeta" [routerLink]="['/recipes', recipe.id]">
            @if (recipe.content.photoUrls[0]; as cover) {
              <img class="fila-imagen" [src]="cover" alt="" />
            } @else {
              <app-generic-cover class="fila-imagen" [kind]="recipe.content.kind" />
            }
            <span class="fila-tarjeta-titulo">{{ recipe.content.title }}</span>
          </a>
        } @empty {
          @if (loaded()) {
            <p class="meta">Todavía no hay publicaciones.</p>
          }
        }
      </div>
    </section>
  `,
})
export class RecipeRow implements OnInit {
  readonly title = input.required<string>();
  readonly params = input.required<Record<string, string>>();
  readonly source = input.required<RecipeSource>();

  protected readonly recipes = signal<readonly Recipe[]>([]);
  protected readonly loaded = signal(false);

  ngOnInit(): void {
    this.source()(null)
      .then(({ recipes }) => this.recipes.set(recipes.slice(0, ROW_SIZE)))
      .catch(() => this.recipes.set([]))
      .finally(() => this.loaded.set(true));
  }
}
