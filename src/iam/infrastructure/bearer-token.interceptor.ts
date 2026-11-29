import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { SessionStore } from '../application/session.store';
import { I18nService } from '../../shared/presentation/i18n.service';

/**
 * Adds the JWT of the current session to the requests sent to the Hostera RESTful API,
 * and sends the user back to sign-in when the API rejects an expired or missing token.
 * Requests to other hosts, such as the Nager.Date holidays API, are left untouched.
 */
export const bearerTokenInterceptor: HttpInterceptorFn = (request, next) => {
  const session = inject(SessionStore);
  const router = inject(Router);
  const toHosteraApi = request.url.startsWith(environment.hosteraApiUrl);
  const token = session.token();
  // The API answers its errors in the language of the workspace
  const headers: Record<string, string> = toHosteraApi
    ? { 'Accept-Language': inject(I18nService).locale() }
    : {};
  if (toHosteraApi && token) headers['Authorization'] = `Bearer ${token}`;
  const authorized = Object.keys(headers).length
    ? request.clone({ setHeaders: headers })
    : request;
  return next(authorized).pipe(
    catchError((error: unknown) => {
      if (
        toHosteraApi &&
        environment.authenticationEnabled &&
        error instanceof HttpErrorResponse &&
        error.status === 401
      ) {
        session.end();
        void router.navigateByUrl('/sign-in');
      }
      return throwError(() => error);
    }),
  );
};
