import { Component, inject } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { fieldError } from '@shared/presentation/field-error';
import { FormSubmission } from '@shared/presentation/form-submission';
import { Notice } from '@shared/presentation/notice';
import { PasswordField } from '@shared/presentation/password-field';
import { SignIn } from '../application/sign-in.use-case';
import { AccessPhotoPanel } from './access-photo-panel';

@Component({
  selector: 'app-sign-in',
  imports: [ReactiveFormsModule, RouterLink, AccessPhotoPanel, Notice, PasswordField],
  host: { class: 'overflow-y-auto pt-[env(safe-area-inset-top)]' },
  templateUrl: './sign-in.page.html',
})
export class SignInPage {
  private readonly signIn = inject(SignIn);
  private readonly router = inject(Router);

  protected readonly form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });
  protected readonly submission = new FormSubmission();
  protected readonly fieldError = fieldError;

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
