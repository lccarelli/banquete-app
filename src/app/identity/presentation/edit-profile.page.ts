import { Router, RouterLink } from '@angular/router';
import { fieldError } from '@shared/presentation/field-error';
import { Notice } from '@shared/presentation/notice';
import { LockSetting } from './lock-setting';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormSubmission } from '@shared/presentation/form-submission';
import { shrinkPhoto } from '@shared/presentation/shrink-photo';
import { CurrentSession } from '../application/current-session';
import { UpdateMyProfile } from '../application/update-my-profile.use-case';
import { BIO_MAX_LENGTH, DISPLAY_NAME_MAX_LENGTH } from '../domain/profile-changes';

const AVATAR_SIDE = 512;

@Component({
  selector: 'app-edit-profile',
  imports: [ReactiveFormsModule, RouterLink, Notice, LockSetting],
  templateUrl: './edit-profile.page.html',
})
export class EditProfilePage implements OnInit {
  private readonly updateMyProfile = inject(UpdateMyProfile);
  private readonly router = inject(Router);

  protected readonly me = inject(CurrentSession).cook;

  protected readonly nameMaxLength = DISPLAY_NAME_MAX_LENGTH;
  protected readonly bioMaxLength = BIO_MAX_LENGTH;
  protected readonly form = new FormGroup({
    displayName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(DISPLAY_NAME_MAX_LENGTH)],
    }),
    bio: new FormControl('', { nonNullable: true }),
  });
  protected readonly avatar = signal<Blob | null>(null);
  protected readonly preview = signal<string | null>(null);
  protected readonly submission = new FormSubmission();
  protected readonly preparing = signal(false);
  protected readonly fieldError = fieldError;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.releasePreview());
  }

  ngOnInit(): void {
    const me = this.me();
    this.form.setValue({ displayName: me?.displayName ?? '', bio: me?.bio ?? '' });
  }

  protected async pickAvatar(input: HTMLInputElement): Promise<void> {
    const file = input.files?.[0];
    input.value = '';
    if (!file) {
      return;
    }
    this.preparing.set(true);
    const avatar = await shrinkPhoto(file, AVATAR_SIDE);
    this.preparing.set(false);
    this.releasePreview();
    this.avatar.set(avatar);
    this.preview.set(URL.createObjectURL(avatar));
  }

  protected save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    void this.submission.run(async () => {
      await this.updateMyProfile.execute({ ...this.form.getRawValue(), avatar: this.avatar() });
      await this.router.navigateByUrl('/account', { replaceUrl: true });
    });
  }

  private releasePreview(): void {
    const preview = this.preview();
    if (preview) {
      URL.revokeObjectURL(preview);
    }
  }
}
