import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonInput,
  IonInputPasswordToggle,
  IonNote,
  IonSpinner,
} from '@ionic/angular';
import { DomainError } from '@shared/domain/domain-error';
import { SignIn } from '../application/sign-in.use-case';

const UNEXPECTED_ERROR = 'No pudimos conectarnos. Probá de nuevo en un momento.';

@Component({
  selector: 'app-sign-in',
  imports: [
    ReactiveFormsModule,
    IonContent,
    IonInput,
    IonInputPasswordToggle,
    IonButton,
    IonNote,
    IonSpinner,
  ],
  templateUrl: './sign-in.page.html',
  styleUrl: './sign-in.page.scss',
})
export class SignInPage {
  private readonly signIn = inject(SignIn);
  private readonly router = inject(Router);

  protected readonly form = inject(NonNullableFormBuilder).group({
    identifier: ['', [Validators.required, Validators.maxLength(30)]],
    password: ['', [Validators.required, Validators.maxLength(12)]],
  });
  protected readonly submitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  protected async submit(): Promise<void> {
    if (this.form.invalid || this.submitting()) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitting.set(true);
    this.errorMessage.set(null);
    try {
      await this.signIn.execute(this.form.getRawValue());
      await this.router.navigateByUrl('/recipes', { replaceUrl: true });
    } catch (error) {
      this.errorMessage.set(error instanceof DomainError ? error.message : UNEXPECTED_ERROR);
    } finally {
      this.submitting.set(false);
    }
  }
}
