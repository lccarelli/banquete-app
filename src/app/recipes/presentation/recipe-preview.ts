import { Component, computed, input } from '@angular/core';
import { RecipeContent } from '../domain/recipe';
import { PreparationStep } from '../domain/preparation-step';
import { SelectedPhoto } from './photo-picker';
import { PublishRecipeForm } from './publish-recipe.form';
import { isFilledStep, toRecipeDraft } from './recipe-draft.mapping';
import { RecipeCover } from './recipe-cover';
import { RecipeIngredients } from './recipe-ingredients';
import { KIND_LABELS, costLabel } from './recipe-labels';
import { RecipeSteps } from './recipe-steps';
import { preparationTime } from './recipe-tabs';

@Component({
  selector: 'app-recipe-preview',
  imports: [RecipeCover, RecipeIngredients, RecipeSteps],
  template: `
    @let current = content();
    <p class="aviso-vista-previa">Así la va a ver la gente</p>
    <article class="detalle" [class.detalle-sin-portada]="!current.photoUrls.length">
      @if (current.photoUrls.length) {
        <app-recipe-cover [content]="current" />
      }
      <div class="detalle-hoja">
        <h2 class="titulo detalle-titulo">{{ current.title }}</h2>
        <p class="detalle-firma">Ahora</p>
        @if (current.note) {
          <p class="detalle-nota">{{ current.note }}</p>
        }
        <ul class="detalle-chips" aria-label="Ficha">
          @if (current.facts.preparationMinutes; as minutes) {
            <li class="detalle-chip">{{ duration(minutes) }}</li>
          }
          @if (current.facts.cost; as cost) {
            <li class="detalle-chip">Costo {{ signs(cost) }}</li>
          }
          @if (current.facts.yield; as yielded) {
            <li class="detalle-chip">
              {{ yielded.amount }} {{ yielded.per === 'units' ? 'unidades' : 'porciones' }}
            </li>
          }
          <li class="detalle-chip detalle-chip-tipo">{{ kindLabels[current.kind] }}</li>
        </ul>
        @if (current.ingredients.length) {
          <section class="seccion-vista-previa">
            <h3 class="etiqueta">Ingredientes · {{ current.ingredients.length }}</h3>
            <app-recipe-ingredients
              [ingredients]="current.ingredients"
              [yielded]="current.facts.yield"
            />
          </section>
        }
        @if (current.steps.length) {
          <section class="seccion-vista-previa">
            <h3 class="etiqueta">Pasos · {{ current.steps.length }}</h3>
            <app-recipe-steps [steps]="current.steps" />
          </section>
        }
      </div>
    </article>
  `,
})
export class RecipePreview {
  readonly form = input.required<PublishRecipeForm>();
  readonly photos = input.required<readonly SelectedPhoto[]>();

  protected readonly kindLabels = KIND_LABELS;
  protected readonly signs = costLabel;
  protected readonly duration = preparationTime;

  protected readonly content = computed<RecipeContent>(() => {
    const draft = toRecipeDraft(this.form(), []);
    const stepPhotos = this.form()
      .getRawValue()
      .steps.filter(isFilledStep)
      .map((step) => step.photos.map((photo) => photo.previewUrl));
    const steps: PreparationStep[] = draft.steps.map((step, index) => ({
      title: step.title,
      text: step.text,
      photoUrls: stepPhotos[index] ?? [],
    }));
    return {
      ...draft,
      steps: draft.kind === 'recipe' ? steps : [],
      ingredients: draft.kind === 'recipe' ? draft.ingredients : [],
      photoUrls: this.photos().map((photo) => photo.previewUrl),
      publishedAt: new Date(),
    };
  });
}
