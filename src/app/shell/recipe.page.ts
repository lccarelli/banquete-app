import { Location } from '@angular/common';
import { Component, inject, input, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { CommentsSection } from '@comments/presentation/comments-section';
import { CurrentSession } from '@identity/application/current-session';
import { RecipeDetail } from '@recipes/presentation/recipe-detail';
import { Icon } from '@shared/presentation/icon';

@Component({
  selector: 'app-recipe-page',
  imports: [RecipeDetail, CommentsSection, Icon],
  host: { '(document:keydown.escape)': 'close()' },
  template: `
    <div class="pagina-detalle">
      <a
        class="boton-icono cerrar-detalle"
        href="/recipes"
        aria-label="Cerrar"
        (click)="close($event)"
      >
        <app-icon name="close" />
      </a>
      <app-recipe-detail
        [recipeId]="recipeId()"
        (removed)="close()"
        (missing)="recipeGone.set(true)"
        (commentsRequested)="comments()?.open()"
      >
        @if (!recipeGone()) {
          <app-comments-section [recipeId]="recipeId()" [myAvatarUrl]="session.cook()?.avatarUrl" />
        }
      </app-recipe-detail>
    </div>
  `,
})
export class RecipePage {
  private readonly location = inject(Location);
  private readonly router = inject(Router);
  protected readonly session = inject(CurrentSession);

  private readonly comments = viewChild(CommentsSection);

  readonly recipeId = input.required<string>();
  protected readonly recipeGone = signal(false);

  protected close(event?: Event): void {
    event?.preventDefault();
    if (history.length > 1) {
      this.location.back();
      return;
    }
    void this.router.navigateByUrl('/recipes');
  }
}
