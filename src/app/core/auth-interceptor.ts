import { inject } from '@angular/core';
import {
  HttpErrorResponse,
  HttpInterceptorFn,
} from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

import { AuthService } from '../services/auth-service';

export const authInterceptor: HttpInterceptorFn = (
  req,
  next,
) => {
  const auth = inject(AuthService);
  const token = auth.token();

  // Agregar el token a cada petición
  const peticion = token
    ? req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`,
        },
      })
    : req;

  // Cerrar sesión si el token es inválido o expiró
  return next(peticion).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && token) {
        auth.logout();
      }

      return throwError(() => error);
    }),
  );
};