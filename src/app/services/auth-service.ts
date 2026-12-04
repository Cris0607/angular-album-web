import { computed, inject, Service, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { switchMap, tap } from 'rxjs';

import { API_URL } from '../api.config';

@Service()
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  readonly token = signal<string | null>(
    localStorage.getItem('token'),
  );

  readonly autenticado = computed(
    () => this.token() !== null,
  );

  registro(
    nombre: string,
    email: string,
    password: string,
  ) {
    return this.http
      .post(`${API_URL}/auth/registro`, {
        nombre,
        email,
        password,
      })
      .pipe(
        switchMap(() => this.login(email, password)),
      );
  }

  login(email: string, password: string) {
    return this.http
      .post<{ access_token: string }>(
        `${API_URL}/auth/login`,
        { email, password },
      )
      .pipe(
        tap(({ access_token }) => {
          localStorage.setItem('token', access_token);
          this.token.set(access_token);
        }),
      );
  }

  logout() {
    localStorage.removeItem('token');
    this.token.set(null);
    this.router.navigate(['/login']);
  }
}