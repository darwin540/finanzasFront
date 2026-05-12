import { CommonModule } from '@angular/common';
import { Component, Input, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AbonoService } from '../../core/abono.service';
import { DeudaService } from '../../core/deuda.service';
import {
  AbonoDetalleResponse,
  AbonoRequest,
  DeudaDetalleResponse,
  DeudaRequest,
} from '../../core/models';
import { NotifierService } from '../../core/notifier.service';
import { ConfirmService } from '../../core/confirm.service';
import { MontoPipe } from '../../shared/monto.pipe';
import { FechaPipe } from '../../shared/fecha.pipe';
import { MontoInputDirective } from '../../shared/monto-input.directive';
import { FechaInputComponent } from '../../shared/fecha-input.component';

@Component({
  selector: 'app-deuda-detalle-page',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    MontoPipe,
    FechaPipe,
    MontoInputDirective,
    FechaInputComponent,
  ],
  templateUrl: './deuda-detalle-page.html',
  styleUrl: './deuda-detalle-page.scss',
})
export class DeudaDetallePage {
  private readonly deudaService = inject(DeudaService);
  private readonly abonoService = inject(AbonoService);
  private readonly notifier = inject(NotifierService);
  private readonly confirm = inject(ConfirmService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  @Input() id?: string;

  protected readonly deuda = signal<DeudaDetalleResponse | null>(null);
  protected readonly cargando = signal(false);

  protected readonly editarDeudaAbierto = signal(false);
  protected readonly editarAbonoId = signal<number | null>(null);
  protected readonly formAbonoAbierto = signal(false);
  protected readonly guardandoDeuda = signal(false);
  protected readonly guardandoAbono = signal(false);

  protected readonly formDeuda = this.fb.group({
    acreedor: ['', Validators.required],
    descripcion: [''],
    montoOriginal: [null as number | null, [Validators.required, Validators.min(0.01)]],
    /** El usuario escribe el porcentaje (ej. 24). Al enviar se divide entre 100. */
    tasaAnualPorcentaje: [
      null as number | null,
      [Validators.required, Validators.min(0), Validators.max(500)],
    ],
    fechaInicio: ['', Validators.required],
  });

  protected readonly formAbono = this.fb.group({
    fecha: ['', Validators.required],
    monto: [null as number | null, [Validators.required, Validators.min(0.01)]],
    notas: [''],
  });

  ngOnInit() {
    this.cargar();
  }

  protected cargar() {
    if (!this.id) return;
    this.cargando.set(true);
    this.deudaService.obtener(this.id).subscribe({
      next: (d) => {
        this.deuda.set(d);
        this.cargando.set(false);
      },
      error: (err: Error) => {
        this.cargando.set(false);
        this.notifier.error(err.message);
      },
    });
  }

  protected porcentaje(tasa: number): string {
    return (tasa * 100).toFixed(2) + '%';
  }

  /** Convierte decimal del backend (0.24) al porcentaje visible (24). */
  private aPorcentaje(tasaDecimal: number): number {
    return Math.round(tasaDecimal * 10000) / 100;
  }

  protected abrirEditarDeuda() {
    const d = this.deuda();
    if (!d) return;
    this.formDeuda.reset({
      acreedor: d.acreedor,
      descripcion: d.descripcion ?? '',
      montoOriginal: d.montoOriginal,
      tasaAnualPorcentaje: this.aPorcentaje(d.tasaAnual),
      fechaInicio: d.fechaInicio,
    });
    this.editarDeudaAbierto.set(true);
  }

  protected guardarDeuda() {
    if (this.formDeuda.invalid) {
      this.formDeuda.markAllAsTouched();
      this.notifier.error('Revisa los campos del formulario.');
      return;
    }
    const d = this.deuda();
    if (!d) return;
    const v = this.formDeuda.getRawValue();
    const payload: DeudaRequest = {
      acreedor: v.acreedor!,
      descripcion: v.descripcion || null,
      montoOriginal: Number(v.montoOriginal),
      tasaAnual: Number(v.tasaAnualPorcentaje) / 100,
      fechaInicio: v.fechaInicio!,
    };
    this.guardandoDeuda.set(true);
    this.deudaService.actualizar(d.id, payload).subscribe({
      next: () => {
        this.guardandoDeuda.set(false);
        this.editarDeudaAbierto.set(false);
        this.notifier.exito('Deuda actualizada.');
        this.cargar();
      },
      error: (err: Error) => {
        this.guardandoDeuda.set(false);
        this.notifier.error(err.message);
      },
    });
  }

  protected async eliminarDeuda() {
    const d = this.deuda();
    if (!d) return;
    const ok = await this.confirm.pedir({
      titulo: 'Eliminar deuda',
      mensaje: `¿Eliminar la deuda con ${d.acreedor}?`,
      detalle: 'Se eliminarán también todos los abonos asociados.',
      tipo: 'peligro',
      textoConfirmar: 'Eliminar',
    });
    if (!ok) return;

    this.deudaService.eliminar(d.id).subscribe({
      next: () => {
        this.notifier.exito('Deuda eliminada.');
        this.router.navigate(['/deudas']);
      },
      error: (err: Error) => this.notifier.error(err.message),
    });
  }

  protected nuevoAbono() {
    const d = this.deuda();
    if (!d) return;
    this.editarAbonoId.set(null);
    this.formAbono.reset({
      fecha: new Date().toISOString().slice(0, 10),
      monto: null,
      notas: '',
    });
    this.formAbonoAbierto.set(true);
  }

  protected editarAbono(abono: AbonoDetalleResponse) {
    this.editarAbonoId.set(abono.id);
    this.formAbono.reset({
      fecha: abono.fecha,
      monto: abono.monto,
      notas: abono.notas ?? '',
    });
    this.formAbonoAbierto.set(true);
  }

  protected cancelarAbono() {
    this.formAbonoAbierto.set(false);
    this.editarAbonoId.set(null);
  }

  protected guardarAbono() {
    if (this.formAbono.invalid) {
      this.formAbono.markAllAsTouched();
      this.notifier.error('Revisa los campos del formulario.');
      return;
    }
    const d = this.deuda();
    if (!d) return;
    const v = this.formAbono.getRawValue();
    const payload: AbonoRequest = {
      deudaId: d.id,
      fecha: v.fecha!,
      monto: Number(v.monto),
      notas: v.notas || null,
    };

    this.guardandoAbono.set(true);
    const id = this.editarAbonoId();
    const obs = id
      ? this.abonoService.actualizar(id, payload)
      : this.abonoService.crear(payload);

    obs.subscribe({
      next: () => {
        this.guardandoAbono.set(false);
        this.formAbonoAbierto.set(false);
        this.editarAbonoId.set(null);
        this.notifier.exito(id ? 'Abono actualizado.' : 'Abono registrado.');
        this.cargar();
      },
      error: (err: Error) => {
        this.guardandoAbono.set(false);
        this.notifier.error(err.message);
      },
    });
  }

  protected async eliminarAbono(abono: AbonoDetalleResponse) {
    const ok = await this.confirm.pedir({
      titulo: 'Eliminar abono',
      mensaje: `¿Eliminar el abono del ${abono.fecha}?`,
      detalle: 'Se recalcularán intereses y saldos del resto de abonos.',
      tipo: 'peligro',
      textoConfirmar: 'Eliminar',
    });
    if (!ok) return;

    this.abonoService.eliminar(abono.id).subscribe({
      next: () => {
        this.notifier.exito('Abono eliminado.');
        this.cargar();
      },
      error: (err: Error) => this.notifier.error(err.message),
    });
  }
}
