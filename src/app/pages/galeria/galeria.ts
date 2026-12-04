import {
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';

import { FotosService } from '../../services/fotos-service';
import { AuthService } from '../../services/auth-service';
import type { Foto } from '../../models/foto';

@Component({
  selector: 'app-galeria',
  imports: [FormsModule],
  templateUrl: './galeria.html',
  styleUrl: './galeria.css',
})
export class Galeria implements OnInit {
  private fotosService = inject(FotosService);
  protected auth = inject(AuthService);

  protected fotos = signal<Foto[]>([]);
  protected total = signal(0);
  protected cargando = signal(true);
  protected busqueda = signal('');
  protected error = signal('');

  // Paginación
  protected pagina = signal(1);
  protected limite = signal(12);

  protected totalPaginas = computed(() =>
    Math.max(
      1,
      Math.ceil(this.total() / this.limite()),
    ),
  );

  private filtroBusqueda = '';

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    this.error.set('');

    this.fotosService
      .listar({
        q: this.filtroBusqueda,
        page: this.pagina(),
        limit: this.limite(),
      })
      .subscribe({
        next: (respuesta) => {
          this.fotos.set(respuesta.data);
          this.total.set(respuesta.total);
          this.pagina.set(respuesta.page);
          this.limite.set(respuesta.limit);

          if (this.pagina() > this.totalPaginas()) {
            this.pagina.set(this.totalPaginas());
            this.cargar();
            return;
          }

          this.cargando.set(false);
        },
        error: () => {
          this.error.set('No se pudieron cargar las fotos');
          this.cargando.set(false);
        },
      });
  }

  buscar() {
    this.filtroBusqueda = this.busqueda().trim();
    this.pagina.set(1);
    this.cargar();
  }

  anterior() {
    if (this.pagina() > 1) {
      this.pagina.update((pagina) => pagina - 1);
      this.cargar();
    }
  }

  siguiente() {
    if (this.pagina() < this.totalPaginas()) {
      this.pagina.update((pagina) => pagina + 1);
      this.cargar();
    }
  }

  actualizarCalificacion(
    foto: Foto,
    valor: string,
  ) {
    const calificacion = Number(valor);

    if (
      valor.trim() === '' ||
      !Number.isFinite(calificacion) ||
      calificacion < 0 ||
      calificacion > 5
    ) {
      alert('La calificación debe estar entre 0 y 5');
      return;
    }

    this.fotosService
      .actualizarCalificacion(foto.id, calificacion)
      .subscribe({
        next: (actualizada) => {
          this.fotos.update((lista) =>
            lista.map((f) =>
              f.id === actualizada.id
                ? actualizada
                : f,
            ),
          );

          alert('Calificación actualizada correctamente');
        },
        error: (e) => {
          alert(
            e.status === 403
              ? 'Solo el autor o un administrador puede editar esta foto'
              : 'Error al actualizar la calificación',
          );
        },
      });
  }

  eliminar(foto: Foto) {
    this.fotosService.eliminar(foto.id).subscribe({
      next: () => {
        this.cargar();
      },
      error: (e) =>
        alert(
          e.status === 403
            ? 'Solo un admin puede eliminar'
            : 'Error al eliminar la foto',
        ),
    });
  }
}