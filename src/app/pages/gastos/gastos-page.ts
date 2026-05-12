import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CategoriaService } from '../../core/categoria.service';
import { GastoService } from '../../core/gasto.service';
import { GastoResponse, MovimientoRequest } from '../../core/models';
import { NotifierService } from '../../core/notifier.service';
import { ConfirmService } from '../../core/confirm.service';
import { MontoPipe } from '../../shared/monto.pipe';
import { FechaPipe } from '../../shared/fecha.pipe';
import { MontoInputDirective } from '../../shared/monto-input.directive';
import { FechaInputComponent } from '../../shared/fecha-input.component';

@Component({
  selector: 'app-gastos-page',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MontoPipe,
    FechaPipe,
    MontoInputDirective,
    FechaInputComponent,
  ],
  templateUrl: './gastos-page.html',
  styleUrl: '../movimiento.scss',
})
export class GastosPage {
  private readonly gastoService = inject(GastoService);
  private readonly categoriaService = inject(CategoriaService);
  private readonly notifier = inject(NotifierService);
  private readonly confirm = inject(ConfirmService);
  private readonly fb = inject(FormBuilder);

  protected readonly gastos = signal<GastoResponse[]>([]);
  protected readonly categorias = signal<string[]>([]);
  protected readonly editandoId = signal<number | null>(null);
  protected readonly formAbierto = signal(false);
  protected readonly guardando = signal(false);

  protected readonly form = this.fb.group({
    fecha: [new Date().toISOString().slice(0, 10), Validators.required],
    categoria: ['', Validators.required],
    descripcion: [''],
    notas: [''],
    monto: [null as number | null, [Validators.required, Validators.min(0.01)]],
  });

  protected readonly total = computed(() =>
    this.gastos().reduce((acc, g) => acc + g.monto, 0)
  );

  constructor() {
    this.cargar();
  }

  protected cargar() {
    this.gastoService.listar().subscribe({
      next: (lista) =>
        this.gastos.set([...lista].sort((a, b) => b.fecha.localeCompare(a.fecha))),
      error: (err: Error) => this.notifier.error(err.message),
    });
    this.categoriaService.listar().subscribe({
      next: (c) => this.categorias.set(c.gastos),
      error: (err: Error) => this.notifier.error(err.message),
    });
  }

  protected nuevo() {
    this.editandoId.set(null);
    this.form.reset({
      fecha: new Date().toISOString().slice(0, 10),
      categoria: this.categorias()[0] ?? '',
      descripcion: '',
      notas: '',
      monto: null,
    });
    this.formAbierto.set(true);
  }

  protected editar(gasto: GastoResponse) {
    this.editandoId.set(gasto.id);
    this.form.reset({
      fecha: gasto.fecha,
      categoria: gasto.categoria,
      descripcion: gasto.descripcion ?? '',
      notas: gasto.notas ?? '',
      monto: gasto.monto,
    });
    this.formAbierto.set(true);
  }

  protected cancelar() {
    this.formAbierto.set(false);
    this.editandoId.set(null);
  }

  protected guardar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.notifier.error('Revisa los campos del formulario.');
      return;
    }
    const v = this.form.getRawValue();
    const payload: MovimientoRequest = {
      fecha: v.fecha!,
      categoria: v.categoria!,
      descripcion: v.descripcion || null,
      notas: v.notas || null,
      monto: Number(v.monto),
    };

    this.guardando.set(true);
    const id = this.editandoId();
    const obs = id
      ? this.gastoService.actualizar(id, payload)
      : this.gastoService.crear(payload);

    obs.subscribe({
      next: () => {
        this.guardando.set(false);
        this.formAbierto.set(false);
        this.editandoId.set(null);
        this.notifier.exito(id ? 'Gasto actualizado.' : 'Gasto creado.');
        this.cargar();
      },
      error: (err: Error) => {
        this.guardando.set(false);
        this.notifier.error(err.message);
      },
    });
  }

  protected async eliminar(gasto: GastoResponse) {
    const ok = await this.confirm.pedir({
      titulo: 'Eliminar gasto',
      mensaje: `¿Eliminar este gasto de ${gasto.categoria}?`,
      detalle: 'Esta acción no se puede deshacer.',
      tipo: 'peligro',
      textoConfirmar: 'Eliminar',
    });
    if (!ok) return;

    this.gastoService.eliminar(gasto.id).subscribe({
      next: () => {
        this.notifier.exito('Gasto eliminado.');
        this.cargar();
      },
      error: (err: Error) => this.notifier.error(err.message),
    });
  }
}
