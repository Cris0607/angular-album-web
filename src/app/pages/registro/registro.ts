import {
  Component,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  Router,
  RouterLink,
} from '@angular/router';

import { AuthService } from '../../services/auth-service';

@Component({
  selector: 'app-registro',
  imports: [FormsModule, RouterLink],
  templateUrl: './registro.html',
  styleUrl: './registro.css',
})
export class Registro {
  private auth = inject(AuthService);
  private router = inject(Router);

  protected nombre = signal('');
  protected email = signal('');
  protected password = signal('');
  protected confirmarPassword = signal('');

  protected errores = signal<string[]>([]);
  protected enviando = signal(false);

  registrar() {
    if (this.enviando()) {
      return;
    }

    this.errores.set([]);

    if (this.password() !== this.confirmarPassword()) {
      this.errores.set([
        'Las contraseñas no coinciden',
      ]);
      return;
    }

    this.enviando.set(true);

    this.auth
      .registro(
        this.nombre().trim(),
        this.email().trim(),
        this.password(),
      )
      .subscribe({
        next: () => {
          this.enviando.set(false);
          this.router.navigate(['/']);
        },
        error: (e) => {
          this.enviando.set(false);

          this.errores.set(
            [
              e.error?.message ??
                'No se pudo completar el registro',
            ].flat(),
          );
        },
      });
  }
}