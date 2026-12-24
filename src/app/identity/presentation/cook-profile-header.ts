import { Component, OnInit, inject, input, signal } from '@angular/core';
import { DomainError } from '@shared/domain/domain-error';
import { Notice } from '@shared/presentation/notice';
import { GetCookProfile } from '../application/get-cook-profile.use-case';
import { PublicProfile } from '../domain/cook';

const LOAD_ERROR = 'No pudimos traer el perfil.';

@Component({
  selector: 'app-cook-profile-header',
  imports: [Notice],
  templateUrl: './cook-profile-header.html',
})
export class CookProfileHeader implements OnInit {
  private readonly getCookProfile = inject(GetCookProfile);

  readonly username = input.required<string>();

  protected readonly profile = signal<PublicProfile | null>(null);
  protected readonly errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    void this.load();
  }

  private async load(): Promise<void> {
    try {
      this.profile.set(await this.getCookProfile.execute({ username: this.username() }));
    } catch (error) {
      this.errorMessage.set(error instanceof DomainError ? error.message : LOAD_ERROR);
    }
  }
}
