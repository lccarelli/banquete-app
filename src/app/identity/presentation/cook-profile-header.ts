import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { IonAvatar, IonButton, IonSpinner } from '@ionic/angular';
import { DomainError } from '@shared/domain/domain-error';
import { CurrentSession } from '../application/current-session';
import { GetCookProfile } from '../application/get-cook-profile.use-case';
import { SignOut } from '../application/sign-out.use-case';
import { PublicProfile } from '../domain/cook';

const LOAD_ERROR = 'No pudimos traer el perfil.';

@Component({
  selector: 'app-cook-profile-header',
  imports: [IonAvatar, IonButton, IonSpinner],
  templateUrl: './cook-profile-header.html',
  styleUrl: './cook-profile-header.scss',
})
export class CookProfileHeader implements OnInit {
  private readonly getCookProfile = inject(GetCookProfile);
  private readonly signOut = inject(SignOut);
  private readonly router = inject(Router);
  private readonly session = inject(CurrentSession);

  readonly username = input.required<string>();

  protected readonly profile = signal<PublicProfile | null>(null);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly mine = computed(
    () => this.profile()?.username === this.session.cook()?.username,
  );

  ngOnInit(): void {
    void this.load();
  }

  protected async load(): Promise<void> {
    this.errorMessage.set(null);
    try {
      this.profile.set(await this.getCookProfile.execute({ username: this.username() }));
    } catch (error) {
      this.errorMessage.set(error instanceof DomainError ? error.message : LOAD_ERROR);
    }
  }

  protected async leave(): Promise<void> {
    await this.signOut.execute();
    await this.router.navigateByUrl('/sign-in', { replaceUrl: true });
  }
}
