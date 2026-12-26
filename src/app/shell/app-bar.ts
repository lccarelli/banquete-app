import { SeasonLogo } from './season-logo';
import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CurrentSession } from '@identity/application/current-session';
import { SignOut } from '@identity/application/sign-out.use-case';
import { NotificationsBell } from '@notifications/presentation/notifications-bell';
import { Icon } from '@shared/presentation/icon';
import { ScrollDirection } from '@shared/presentation/scroll-direction';

@Component({
  selector: 'app-bar',
  imports: [RouterLink, RouterLinkActive, Icon, NotificationsBell, SeasonLogo],
  templateUrl: './app-bar.html',
})
export class AppBar {
  private readonly signOut = inject(SignOut);
  private readonly router = inject(Router);
  protected readonly scroll = inject(ScrollDirection);
  protected readonly cook = inject(CurrentSession).cook;

  protected async leave(): Promise<void> {
    await this.signOut.execute();
    await this.router.navigateByUrl('/sign-in', { replaceUrl: true });
  }
}
