import { HttpErrorResponse, HttpInterceptorFn, HttpStatusCode } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { CurrentSession } from '../application/current-session';
import { SignOut } from '../application/sign-out.use-case';

export const bearerTokenInterceptor: HttpInterceptorFn = (request, next) => {
  const token = inject(CurrentSession).token();
  if (!token) {
    return next(request);
  }
  const signOut = inject(SignOut);
  const router = inject(Router);
  const authorized = request.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
  return next(authorized).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === HttpStatusCode.Unauthorized) {
        void signOut.execute().then(() => router.navigateByUrl('/sign-in'));
      }
      return throwError(() => error);
    }),
  );
};
