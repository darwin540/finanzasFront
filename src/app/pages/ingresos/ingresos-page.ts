import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CategoriaService } from '../../core/categoria.service';
import { IngresoService } from '../../core/ingreso.service';
import {
  CATEGORIA_PRESTAMO_RECIBIDO,
  IngresoResponse,
  MovimientoRequest,
  PrestamoRecibidoRequest,
} from '../../core/models';
import { NotifierService } from '../../core/notifier.service';
import { ConfirmService } from '../../core/confirm.service';
import { MontoPipe } from '../../shared/monto.pipe';
import { FechaPipe } from '../../shared/fecha.pipe';
import { MontoInputDirective } from '../../shared/monto-input.directive';
import { FechaInputComponent } from '../../shared/fecha-input.component';

type Paso = 'datos' | 'deuda';

@Component({
  selector: 'app-ingresos-page',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MontoPipe,
    FechaPipe,
    MontoInputDirective,
    FechaInputComponent,
  ],
  templateUrl: './ingresos-page.html',
  styleUrl: '../movimiento.scss',
})
export class IngresosPage {
  private readonly ingresoService = inject(IngresoService);
  private readonly categoriaService = inject(CategoriaService);
  private readonly notifier = inject(NotifierService);
  private readonly confirm = inject(ConfirmService);
  private readonly fb = inject(FormBuilder);

  protected readonly CATEGORIA_PRESTAMO = CATEGORIA_PRESTAMO_RECIBIDO;

  protected readonly ingresos = signal<IngresoResponse[]>([]);
  protected readonly categorias = signal<string[]>([]);
  protected readonly editandoId = signal<number | null>(null);
  protected readonly formAbierto = signal(false);
  protected readonly guardando = signal(false);
  protected readonly paso = signal<Paso>('datos');

  protected readonly form = this.fb.group({
    fecha: [new Date().toISOString().slice(0, 10), Validators.required],
    categoria: ['', Validators.required],
    descripcion: [''],
    notas: [''],
    monto: [null as number | null, [Validators.required, Validators.min(0.01)]],
  });

  protected readonly formDeuda = this.fb.group({
    acreedor: ['', Validators.required],
    descripcionDeuda: [''],
    /** El usuario escribe el porcentaje (ej. 24). Al enviar se divide entre 100. */
    tasaAnualPorcentaje: [
      null as number | null,
      [Validators.required, Validators.min(0), Validators.max(500)],
    ],
  });

  protected readonly esPrestamoRecibido = computed(() => {
    // recomputa cuando cambia el valor del form (gracias a valueChanges suscrito abajo)
    return this.categoriaSeleccionada() === CATEGORIA_PRESTAMO_RECIBIDO;
  });

  protected readonly total = computed(() =>
    this.ingresos().reduce((acc, i) => acc + i.monto, 0)
  );

  /** Espejo en signal del valor del control "categoria" para usar en computed. */
  private readonly categoriaSeleccionada = signal('');

  constructor() {
    this.cargar();
    this.form.controls.categoria.valueChanges.subscribe((valor) => {
      this.categoriaSeleccionada.set(valor ?? '');
    });
  }

  protected cargar() {
    this.ingresoService.listar().subscribe({
      next: (lista) =>
        this.ingresos.set(
          [...lista].sort((a, b) => b.fecha.localeCompare(a.fecha))
        ),
      error: (err: Error) => this.notifier.error(err.message),
    });
    this.categoriaService.listar().subscribe({
      next: (c) => this.categorias.set(c.ingresos),
      error: (err: Error) => this.notifier.error(err.message),
    });
  }

  protected nuevo() {
    this.editandoId.set(null);
    this.paso.set('datos');
    this.form.reset({
      fecha: new Date().toISOString().slice(0, 10),
      categoria: this.categorias()[0] ?? '',
      descripcion: '',
      notas: '',
      monto: null,
    });
    this.formDeuda.reset({
      acreedor: '',
      descripcionDeuda: '',
      tasaAnualPorcentaje: 0,
    });
    this.formAbierto.set(true);
  }

  protected editar(ingreso: IngresoResponse) {
    this.editandoId.set(ingreso.id);
    this.paso.set('datos');
    this.form.reset({
      fecha: ingreso.fecha,
      categoria: ingreso.categoria,
      descripcion: ingreso.descripcion ?? '',
      notas: ingreso.notas ?? '',
      monto: ingreso.monto,
    });
    this.formAbierto.set(true);
  }

  protected cancelar() {
    this.formAbierto.set(false);
    this.editandoId.set(null);
    this.paso.set('datos');
  }

  protected volverADatos() {
    this.paso.set('datos');
  }

  /**
   * Botón principal del formulario: en edición/categoría normal crea el ingreso.
   * Si es "Préstamo recibido" en modo creación, avanza al paso 2.
   */
  protected continuarOguardar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.notifier.error('Revisa los campos del formulario.');
      return;
    }

    const editando = this.editandoId() !== null;
    if (!editando && this.esPrestamoRecibido()) {
      this.paso.set('deuda');
      return;
    }

    this.guardarIngreso();
  }

  private guardarIngreso() {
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
      ? this.ingresoService.actualizar(id, payload)
      : this.ingresoService.crear(payload);

    obs.subscribe({
      next: () => {
        this.guardando.set(false);
        this.formAbierto.set(false);
        this.editandoId.set(null);
        this.notifier.exito(id ? 'Ingreso actualizado.' : 'Ingreso creado.');
        this.cargar();
      },
      error: (err: Error) => {
        this.guardando.set(false);
        this.notifier.error(err.message);
      },
    });
  }

  /** Confirma el préstamo recibido: crea ingreso + deuda en una sola llamada. */
  protected confirmarPrestamoRecibido() {
    if (this.formDeuda.invalid) {
      this.formDeuda.markAllAsTouched();
      this.notifier.error('Revisa los campos del préstamo.');
      return;
    }
    const ingresoForm = this.form.getRawValue();
    const deudaForm = this.formDeuda.getRawValue();

    const payload: PrestamoRecibidoRequest = {
      fecha: ingresoForm.fecha!,
      monto: Number(ingresoForm.monto),
      notas: ingresoForm.notas || null,
      acreedor: deudaForm.acreedor!,
      descripcionDeuda: deudaForm.descripcionDeuda || null,
      tasaAnual: Number(deudaForm.tasaAnualPorcentaje) / 100,
    };

    this.guardando.set(true);
    this.ingresoService.crearPrestamoRecibido(payload).subscribe({
      next: () => {
        this.guardando.set(false);
        this.formAbierto.set(false);
        this.editandoId.set(null);
        this.paso.set('datos');
        this.notifier.exito('Préstamo registrado: ingreso y deuda creados.');
        this.cargar();
      },
      error: (err: Error) => {
        this.guardando.set(false);
        this.notifier.error(err.message);
      },
    });
  }

  protected async eliminar(ingreso: IngresoResponse) {
    const ok = await this.confirm.pedir({
      titulo: 'Eliminar ingreso',
      mensaje: `¿Eliminar este ingreso de ${ingreso.categoria}?`,
      detalle: 'Esta acción no se puede deshacer.',
      tipo: 'peligro',
      textoConfirmar: 'Eliminar',
    });
    if (!ok) return;

    this.ingresoService.eliminar(ingreso.id).subscribe({
      next: () => {
        this.notifier.exito('Ingreso eliminado.');
        this.cargar();
      },
      error: (err: Error) => this.notifier.error(err.message),
    });
  }

  protected errorEn(formName: 'ingreso' | 'deuda', campo: string): string | null {
    const control =
      formName === 'ingreso' ? this.form.get(campo) : this.formDeuda.get(campo);
    if (!control || !control.touched || !control.errors) {
      return null;
    }
    if (control.errors['required']) return 'Campo obligatorio.';
    if (control.errors['min']) return `Mínimo ${control.errors['min'].min}.`;
    if (control.errors['max']) return `Máximo ${control.errors['max'].max}.`;
    return 'Valor inválido.';
  }
}
