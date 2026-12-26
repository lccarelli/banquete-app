import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LockScreen } from '@identity/presentation/lock-screen';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, LockScreen],
  template: '<router-outlet /><app-lock-screen />',
})
export class App {}
