import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { AuthService } from '../../services/auth-service';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private auth = inject(AuthService);
  private router = inject(Router);

  protected email = signal('');
  protected password = signal('');
  protected error = signal('');

  ingresar() {
    this.error.set('');

    this.auth
      .login(this.email(), this.password())
      .subscribe({
        next: () => this.router.navigate(['/']),
        error: (error: HttpErrorResponse) =>
          this.error.set(
            error.status === 401
              ? 'Correo o contraseña incorrectos'
              : 'No se pudo iniciar sesión. Intenta de nuevo.',
          ),
      });
  }
}
