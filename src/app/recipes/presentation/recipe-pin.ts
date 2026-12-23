import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '@shared/presentation/icon';
import { RelativeDatePipe } from '@shared/presentation/relative-date.pipe';
import { Recipe } from '../domain/recipe';
import { SharedRecipe } from '../domain/shared-recipe';
import { GenericCover } from './generic-cover';
import { KIND_LABELS } from './recipe-labels';
import { ShareButton } from './share-button';

@Component({
  selector: 'app-recipe-pin',
  imports: [RouterLink, Icon, RelativeDatePipe, GenericCover, ShareButton],
  host: { class: 'pin-contenedor' },
  templateUrl: './recipe-pin.html',
})
export class RecipePin {
  readonly recipe = input.required<Recipe>();
  readonly share = input<SharedRecipe | null>(null);
  readonly likeToggled = output<void>();
  readonly saveToggled = output<void>();

  protected readonly kindLabels = KIND_LABELS;
}
