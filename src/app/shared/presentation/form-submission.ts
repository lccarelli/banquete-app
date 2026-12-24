import { signal } from '@angular/core';
import { DomainError } from '@shared/domain/domain-error';

const UNEXPECTED_ERROR = 'Ocurrió un error inesperado. Intentá de nuevo.';

export class FormSubmission {
  readonly submitting = signal(false);
  readonly errorMessage = signal<string | null>(null);

  async run(action: () => Promise<void>): Promise<void> {
    if (this.submitting()) {
      return;
    }
    this.submitting.set(true);
    this.errorMessage.set(null);
    try {
      await action();
    } catch (error) {
      this.errorMessage.set(error instanceof DomainError ? error.message : UNEXPECTED_ERROR);
    } finally {
      this.submitting.set(false);
    }
  }
}
