import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LockOffer } from '@identity/presentation/lock-offer';
import { AppBar } from './app-bar';

@Component({
  selector: 'app-layout',
  imports: [RouterOutlet, AppBar, LockOffer],
  template: `
    <main class="min-h-screen pb-28 lg:pb-8 lg:pl-20">
      <app-bar />
      <app-lock-offer />
      <router-outlet />
    </main>
  `,
})
export class Layout {}
