import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-saved-tabs',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="solapas-guardadas" aria-label="Cómo ver tus guardadas">
      <a
        routerLink="/account/saved"
        routerLinkActive="activa"
        ariaCurrentWhenActive="page"
        [routerLinkActiveOptions]="{ exact: true }"
        >De la A a la Z</a
      >
      <a
        routerLink="/account/saved/cookbooks"
        routerLinkActive="activa"
        ariaCurrentWhenActive="page"
        >Mis recetarios</a
      >
    </nav>
  `,
})
export class SavedTabs {}
