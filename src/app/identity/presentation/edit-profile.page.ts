import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  IonAvatar,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonNote,
  IonSpinner,
  IonTextarea,
  IonTitle,
  IonToolbar,
  ModalController,
} from '@ionic/angular';
import { FormSubmission } from '@shared/presentation/form-submission';
import { shrinkPhoto } from '@shared/presentation/shrink-photo';
import { CurrentSession } from '../application/current-session';
import { UpdateMyProfile } from '../application/update-my-profile.use-case';
import { BIO_MAX_LENGTH, DISPLAY_NAME_MAX_LENGTH } from '../domain/profile-changes';

export const PROFILE_SAVED = 'saved';
const AVATAR_SIDE = 512;

@Component({
  selector: 'app-edit-profile',
  imports: [
    ReactiveFormsModule,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonButton,
    IonTitle,
    IonContent,
    IonAvatar,
    IonInput,
    IonTextarea,
    IonNote,
    IonSpinner,
  ],
  templateUrl: './edit-profile.page.html',
  styleUrl: './edit-profile.page.scss',
})
export class EditProfilePage implements OnInit {
  private readonly updateMyProfile = inject(UpdateMyProfile);
  private readonly modals = inject(ModalController);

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
    const avatar = await shrinkPhoto(file, AVATAR_SIDE);
    this.releasePreview();
    this.avatar.set(avatar);
    this.preview.set(URL.createObjectURL(avatar));
  }

  protected cancel(): void {
    void this.modals.dismiss(null, 'cancel');
  }

  protected save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    void this.submission.run(async () => {
      await this.updateMyProfile.execute({ ...this.form.getRawValue(), avatar: this.avatar() });
      await this.modals.dismiss(null, PROFILE_SAVED);
    });
  }

  private releasePreview(): void {
    const preview = this.preview();
    if (preview) {
      URL.revokeObjectURL(preview);
    }
  }
}
