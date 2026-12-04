import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { FotosService } from '../../services/fotos-service';

@Component({
  selector: 'app-nueva-foto',
  imports: [FormsModule],
  templateUrl: './nueva-foto.html',
  styleUrl: './nueva-foto.css',
})
export class NuevaFoto {
  private fotosService = inject(FotosService);
  private router = inject(Router);

  protected titulo = signal('');
  protected ruta = signal('');
  protected calificacion = signal(0);
  protected etiquetas = signal('');
  protected errores = signal<string[]>([]);

  guardar() {
    this.errores.set([]);

    this.fotosService
      .crear({
        titulo: this.titulo(),
        descripcion: null,
        ruta: this.ruta(),
        calificacion: Number(this.calificacion()),
        etiquetas: this.etiquetas()
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      })
      .subscribe({
        next: () => this.router.navigate(['/']),
        error: (e) =>
          this.errores.set(
            [e.error?.message ?? 'Error al guardar la foto'].flat(),
          ),
      });
  }
}