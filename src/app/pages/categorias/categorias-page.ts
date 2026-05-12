import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CategoriaService } from '../../core/categoria.service';
import { NotifierService } from '../../core/notifier.service';
import { ConfirmService } from '../../core/confirm.service';

@Component({
  selector: 'app-categorias-page',
  imports: [CommonModule, FormsModule],
  templateUrl: './categorias-page.html',
  styleUrl: './categorias-page.scss',
})
export class CategoriasPage {
  private readonly categoriaService = inject(CategoriaService);
  private readonly notifier = inject(NotifierService);
  private readonly confirm = inject(ConfirmService);

  protected readonly ingresos = signal<string[]>([]);
  protected readonly gastos = signal<string[]>([]);
  protected readonly nuevaIngreso = signal('');
  protected readonly nuevaGasto = signal('');
  protected readonly guardando = signal(false);

  constructor() {
    this.cargar();
  }

  protected cargar() {
    this.categoriaService.listar().subscribe({
      next: (c) => {
        this.ingresos.set([...c.ingresos].sort());
        this.gastos.set([...c.gastos].sort());
      },
      error: (err: Error) => this.notifier.error(err.message),
    });
  }

  protected agregar(tipo: 'ingresos' | 'gastos') {
    const fuente = tipo === 'ingresos' ? this.nuevaIngreso : this.nuevaGasto;
    const valor = fuente().trim();
    if (!valor) return;

    const actual = tipo === 'ingresos' ? this.ingresos() : this.gastos();
    if (actual.some((c) => c.toLowerCase() === valor.toLowerCase())) {
      this.notifier.error('Esa categoría ya existe.');
      return;
    }

    const nueva = [...actual, valor];
    this.persistir(
      tipo === 'ingresos' ? nueva : this.ingresos(),
      tipo === 'gastos' ? nueva : this.gastos()
    );
    fuente.set('');
  }

  protected async eliminar(tipo: 'ingresos' | 'gastos', categoria: string) {
    const ok = await this.confirm.pedir({
      titulo: 'Eliminar categoría',
      mensaje: `¿Seguro que quieres eliminar la categoría "${categoria}"?`,
      detalle: 'Solo se eliminará si no está en uso por algún movimiento.',
      tipo: 'peligro',
      textoConfirmar: 'Eliminar',
    });
    if (!ok) return;

    const ingresos =
      tipo === 'ingresos' ? this.ingresos().filter((c) => c !== categoria) : this.ingresos();
    const gastos =
      tipo === 'gastos' ? this.gastos().filter((c) => c !== categoria) : this.gastos();

    this.persistir(ingresos, gastos);
  }

  private persistir(ingresos: string[], gastos: string[]) {
    this.guardando.set(true);
    this.categoriaService.actualizar({ ingresos, gastos }).subscribe({
      next: (c) => {
        this.guardando.set(false);
        this.ingresos.set([...c.ingresos].sort());
        this.gastos.set([...c.gastos].sort());
        this.notifier.exito('Categorías actualizadas.');
      },
      error: (err: Error) => {
        this.guardando.set(false);
        this.notifier.error(err.message);
      },
    });
  }
}
