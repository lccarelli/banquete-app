import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { fieldError } from '@shared/presentation/field-error';
import { FormSubmission } from '@shared/presentation/form-submission';
import { Notice } from '@shared/presentation/notice';
import { RequestPasswordReset } from '../application/request-password-reset.use-case';
import { AccessPhotoPanel } from './access-photo-panel';

@Component({
  selector: 'app-forgot-password',
  imports: [ReactiveFormsModule, RouterLink, AccessPhotoPanel, Notice],
  host: { class: 'block pt-[env(safe-area-inset-top)]' },
  templateUrl: './forgot-password.page.html',
})
export class ForgotPasswordPage {
  private readonly requestPasswordReset = inject(RequestPasswordReset);

  protected readonly form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
  });
  protected readonly submission = new FormSubmission();
  protected readonly sentTo = signal<string | null>(null);
  protected readonly fieldError = fieldError;

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { email } = this.form.getRawValue();
    void this.submission.run(async () => {
      await this.requestPasswordReset.execute(email);
      this.sentTo.set(email.trim());
    });
  }
}
