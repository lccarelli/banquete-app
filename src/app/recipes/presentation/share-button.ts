import { Component, input, signal } from '@angular/core';
import { Icon } from '@shared/presentation/icon';
import { RecipeId } from '../domain/recipe';
import { ShareDialog } from './share-dialog';

@Component({
  selector: 'app-share-button',
  imports: [Icon, ShareDialog],
  template: `
    <button
      type="button"
      [class]="buttonClass()"
      aria-label="Compartir"
      title="Compartir"
      (click)="open.set(true)"
    >
      <app-icon name="share" [small]="small()" />
    </button>
    @if (open()) {
      <app-share-dialog [recipeId]="recipeId()" (closed)="open.set(false)" />
    }
  `,
})
export class ShareButton {
  readonly recipeId = input.required<RecipeId>();
  readonly buttonClass = input('boton-metrica');
  readonly small = input(false);

  protected readonly open = signal(false);
}
