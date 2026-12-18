import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      switch (error.status) {
        case 404:
          router.navigateByUrl('/not-found');
          break;

        case 401:
          router.navigateByUrl('/un-authenticated');
          break;

        case 500: {
          const payload = error.error;
          const stateError =
            payload && typeof payload === 'object'
              ? payload
              : { message: typeof payload === 'string' && payload ? payload : error.message };

          router.navigateByUrl('/server-error', { state: { error: stateError } });
          break;
        }
      }

      return throwError(() => error);
    }),
  );
};
