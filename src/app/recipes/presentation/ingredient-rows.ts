import { followForm } from '@shared/presentation/follow-form';
import { Icon } from '@shared/presentation/icon';
import { Component, ElementRef, afterNextRender, inject, input, Injector } from '@angular/core';
import { FormArray, ReactiveFormsModule } from '@angular/forms';
import { measureText, readIngredientLine } from './ingredient-line';
import { IngredientForm, newIngredientForm } from './publish-recipe.form';

@Component({
  selector: 'app-ingredient-rows',
  imports: [ReactiveFormsModule, Icon],
  templateUrl: './ingredient-rows.html',
})
export class IngredientRows {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);

  readonly ingredients = input.required<FormArray<IngredientForm>>();

  constructor() {
    followForm(this.ingredients);
  }

  protected readonly maxRows = 40;

  protected reading(line: string): { measure: string; name: string } | null {
    const ingredient = readIngredientLine(line);
    return ingredient && { measure: measureText(ingredient), name: ingredient.name };
  }

  protected add(): void {
    this.ingredients().push(newIngredientForm());
    afterNextRender(() => this.focusRow(this.ingredients().length - 1), {
      injector: this.injector,
    });
  }

  protected next(event: Event, index: number): void {
    event.preventDefault();
    if (index < this.ingredients().length - 1) {
      this.focusRow(index + 1);
    } else if (this.ingredients().length < this.maxRows) {
      this.add();
    }
  }

  protected remove(index: number): void {
    this.ingredients().removeAt(index);
  }

  private focusRow(index: number): void {
    this.host.nativeElement
      .querySelectorAll<HTMLInputElement>('.ingrediente-linea input')
      [index]?.focus();
  }
}
