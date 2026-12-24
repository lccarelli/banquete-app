import { Component, inject } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { fieldError } from '@shared/presentation/field-error';
import { FormSubmission } from '@shared/presentation/form-submission';
import { Notice } from '@shared/presentation/notice';
import { PasswordField } from '@shared/presentation/password-field';
import { SignUp } from '../application/sign-up.use-case';
import { AccessPhotoPanel } from './access-photo-panel';

@Component({
  selector: 'app-sign-up',
  imports: [ReactiveFormsModule, RouterLink, AccessPhotoPanel, Notice, PasswordField],
  host: { class: 'overflow-y-auto pt-[env(safe-area-inset-top)]' },
  templateUrl: './sign-up.page.html',
})
export class SignUpPage {
  private readonly signUp = inject(SignUp);
  private readonly router = inject(Router);

  protected readonly form = inject(NonNullableFormBuilder).group({
    displayName: ['', [Validators.required, Validators.maxLength(60)]],
    username: ['', [Validators.required, Validators.pattern(/^[A-Za-z0-9_.]{3,30}$/)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });
  protected readonly submission = new FormSubmission();
  protected readonly fieldError = fieldError;

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    void this.submission.run(async () => {
      await this.signUp.execute(this.form.getRawValue());
      await this.router.navigateByUrl('/recipes', { replaceUrl: true });
    });
  }
}
