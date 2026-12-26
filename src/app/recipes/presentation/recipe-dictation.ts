import { Component, inject, output, signal } from '@angular/core';
import { Icon } from '@shared/presentation/icon';
import { Dictation, DictationUnavailable } from '../application/ports/dictation';

@Component({
  selector: 'app-recipe-dictation',
  imports: [Icon],
  templateUrl: './recipe-dictation.html',
})
export class RecipeDictation {
  private readonly dictation = inject(Dictation);

  readonly told = output<string>();

  protected readonly lines = signal<readonly string[]>([]);
  protected readonly hearing = signal<string | null>(null);
  protected readonly problem = signal<string | null>(null);

  protected async listen(): Promise<void> {
    this.problem.set(null);
    this.hearing.set('');
    try {
      const phrase = (await this.dictation.listen((text) => this.hearing.set(text))).trim();
      if (phrase) {
        this.lines.update((lines) => [...lines, phrase]);
      }
    } catch (error) {
      this.problem.set(
        error instanceof DictationUnavailable ? error.message : 'No pudimos escucharte',
      );
    } finally {
      this.hearing.set(null);
    }
  }

  protected stop(): void {
    void this.dictation.stop();
  }

  protected removeLast(): void {
    this.lines.update((lines) => lines.slice(0, -1));
  }

  protected finish(): void {
    this.told.emit(this.lines().join('\n'));
  }
}
