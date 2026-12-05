import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { CurrentSession } from '../application/current-session';

export const guestGuard: CanActivateFn = () =>
  !inject(CurrentSession).isActive() || inject(Router).createUrlTree(['/recipes']);
