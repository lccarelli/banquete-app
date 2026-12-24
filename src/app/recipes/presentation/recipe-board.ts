import { Component, OnInit, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RecipeSource } from './recipe-list.store';

const COVERS = 3;

@Component({
  selector: 'app-recipe-board',
  imports: [RouterLink],
  template: `
    <a class="tablero" [routerLink]="link()" [queryParams]="params()">
      <span class="tablero-collage" aria-hidden="true">
        @for (cover of covers(); track cover) {
          <img class="tablero-portada" [src]="cover" alt="" />
        }
      </span>
      @if (badge(); as text) {
        <span class="tablero-aviso">{{ text }}</span>
      }
      <span class="tablero-titulo">{{ title() }}</span>
      <span class="meta">{{ detail() }}</span>
    </a>
  `,
})
export class RecipeBoard implements OnInit {
  readonly link = input.required<string>();
  readonly params = input<Record<string, string> | null>(null);
  readonly title = input.required<string>();
  readonly detail = input.required<string>();
  readonly source = input.required<RecipeSource>();
  readonly badge = input<string | null>(null);

  protected readonly covers = signal<readonly string[]>([]);

  ngOnInit(): void {
    this.source()(null)
      .then(({ recipes }) =>
        recipes.flatMap((recipe) => recipe.content.photoUrls.slice(0, 1)).slice(0, COVERS),
      )
      .then((covers) => this.covers.set(covers))
      .catch(() => this.covers.set([]));
  }
}
