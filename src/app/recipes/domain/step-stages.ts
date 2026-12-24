import { PreparationStep } from './preparation-step';

export interface NumberedStep {
  readonly number: number;
  readonly text: string;
  readonly photoUrls: readonly string[];
}

export interface StepStage {
  readonly title?: string;
  readonly steps: readonly NumberedStep[];
}

export function toStages(steps: readonly PreparationStep[]): readonly StepStage[] {
  const stages: { title?: string; steps: NumberedStep[] }[] = [];
  steps.forEach((step, index) => {
    if (step.title || !stages.length) {
      stages.push({ title: step.title, steps: [] });
    }
    stages[stages.length - 1].steps.push({
      number: index + 1,
      text: step.text,
      photoUrls: step.photoUrls ?? [],
    });
  });
  return stages;
}
