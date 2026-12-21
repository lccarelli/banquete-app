import { Component, computed, input } from '@angular/core';
import { IonAccordion, IonAccordionGroup, IonItem, IonLabel } from '@ionic/angular';
import { Recipe } from '../domain/recipe';
import { describeFacts, describeIngredient } from './recipe-labels';

@Component({
  selector: 'app-recipe-details',
  imports: [IonAccordionGroup, IonAccordion, IonItem, IonLabel],
  templateUrl: './recipe-details.html',
  styleUrl: './recipe-details.scss',
})
export class RecipeDetails {
  readonly recipe = input.required<Recipe>();
  readonly open = input(false);

  protected readonly content = computed(() => this.recipe().content);
  protected readonly facts = computed(() => describeFacts(this.content().facts));
  protected readonly ingredients = computed(() =>
    this.content().ingredients.map(describeIngredient),
  );
  protected readonly hasDetails = computed(
    () => this.facts() !== '' || this.ingredients().length > 0 || this.content().steps.length > 0,
  );
}
