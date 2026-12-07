import { Component, inject } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonInput,
  IonInputPasswordToggle,
  IonNote,
  IonSpinner,
} from '@ionic/angular';
import { FormSubmission } from '@shared/presentation/form-submission';
import { SignIn } from '../application/sign-in.use-case';

@Component({
  selector: 'app-sign-in',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    IonContent,
    IonInput,
    IonInputPasswordToggle,
    IonButton,
    IonNote,
    IonSpinner,
  ],
  templateUrl: './sign-in.page.html',
  styleUrl: './auth-form.scss',
})
export class SignInPage {
  private readonly signIn = inject(SignIn);
  private readonly router = inject(Router);

  protected readonly form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });
  protected readonly submission = new FormSubmission();

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    void this.submission.run(async () => {
      await this.signIn.execute(this.form.getRawValue());
      await this.router.navigateByUrl('/recipes', { replaceUrl: true });
    });
  }
}
