import { Component, computed, input } from '@angular/core';
import { PreparationStep } from '../domain/preparation-step';
import { toStages } from '../domain/step-stages';
import { timesIn } from './kitchen-times';
import { StepTimer } from './step-timer';

@Component({
  selector: 'app-recipe-steps',
  imports: [StepTimer],
  template: `
    @for (stage of stages(); track $index) {
      <section class="etapa">
        @if (stage.title) {
          <h3 class="etapa-titulo">{{ stage.title }}</h3>
        }
        <ol class="etapa-pasos">
          @for (step of stage.steps; track step.number) {
            <li class="paso-detalle">
              <span class="paso-numero" aria-hidden="true">{{ step.number }}</span>
              <span class="texto-oculto">Paso {{ step.number }}:</span>
              <span class="paso-texto">{{ step.text }}</span>
              @if (firstTime(step.text); as minutes) {
                <app-step-timer [minutes]="minutes" />
              }
              @if (step.photoUrls.length) {
                <div class="paso-fotos">
                  @for (url of step.photoUrls; track url; let n = $index) {
                    <img
                      class="paso-foto-detalle"
                      [src]="url"
                      [alt]="'Foto ' + (n + 1) + ' del paso ' + step.number"
                      loading="lazy"
                    />
                  }
                </div>
              }
            </li>
          }
        </ol>
      </section>
    }
  `,
})
export class RecipeSteps {
  readonly steps = input.required<readonly PreparationStep[]>();

  protected readonly stages = computed(() => toStages(this.steps()));

  protected firstTime(text: string): number | null {
    return timesIn(text)[0] || null;
  }
}
