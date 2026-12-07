import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonAvatar,
  IonButton,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { CurrentSession } from '../application/current-session';
import { SignOut } from '../application/sign-out.use-case';

@Component({
  selector: 'app-account',
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, IonItem, IonAvatar, IonLabel, IonButton],
  templateUrl: './account.page.html',
})
export class AccountPage {
  private readonly signOut = inject(SignOut);
  private readonly router = inject(Router);

  protected readonly cook = inject(CurrentSession).cook;

  protected async leave(): Promise<void> {
    await this.signOut.execute();
    await this.router.navigateByUrl('/sign-in', { replaceUrl: true });
  }
}
