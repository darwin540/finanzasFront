import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DeudaService } from '../../core/deuda.service';
import { DeudaRequest, DeudaResumenResponse } from '../../core/models';
import { NotifierService } from '../../core/notifier.service';
import { ConfirmService } from '../../core/confirm.service';
import { MontoPipe } from '../../shared/monto.pipe';
import { FechaPipe } from '../../shared/fecha.pipe';
import { MontoInputDirective } from '../../shared/monto-input.directive';
import { FechaInputComponent } from '../../shared/fecha-input.component';

@Component({
  selector: 'app-deudas-page',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    MontoPipe,
    FechaPipe,
    MontoInputDirective,
    FechaInputComponent,
  ],
  templateUrl: './deudas-page.html',
  styleUrl: './deudas-page.scss',
})
export class DeudasPage {
  private readonly deudaService = inject(DeudaService);
  private readonly notifier = inject(NotifierService);
  private readonly confirm = inject(ConfirmService);
  private readonly fb = inject(FormBuilder);

  protected readonly deudas = signal<DeudaResumenResponse[]>([]);
  protected readonly formAbierto = signal(false);
  protected readonly guardando = signal(false);

  protected readonly form = this.fb.group({
    acreedor: ['', Validators.required],
    descripcion: [''],
    montoOriginal: [null as number | null, [Validators.required, Validators.min(0.01)]],
    /** El usuario escribe el porcentaje (ej. 24). Al enviar se divide entre 100. */
    tasaAnualPorcentaje: [
      null as number | null,
      [Validators.required, Validators.min(0), Validators.max(500)],
    ],
    fechaInicio: [new Date().toISOString().slice(0, 10), Validators.required],
  });

  constructor() {
    this.cargar();
  }

  protected cargar() {
    this.deudaService.listar().subscribe({
      next: (lista) => this.deudas.set(lista),
      error: (err: Error) => this.notifier.error(err.message),
    });
  }

  protected nueva() {
    this.form.reset({
      acreedor: '',
      descripcion: '',
      montoOriginal: null,
      tasaAnualPorcentaje: 0,
      fechaInicio: new Date().toISOString().slice(0, 10),
    });
    this.formAbierto.set(true);
  }

  protected cancelar() {
    this.formAbierto.set(false);
  }

  protected crear() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.notifier.error('Revisa los campos del formulario.');
      return;
    }
    const v = this.form.getRawValue();
    const payload: DeudaRequest = {
      acreedor: v.acreedor!,
      descripcion: v.descripcion || null,
      montoOriginal: Number(v.montoOriginal),
      tasaAnual: Number(v.tasaAnualPorcentaje) / 100,
      fechaInicio: v.fechaInicio!,
    };

    this.guardando.set(true);
    this.deudaService.crear(payload).subscribe({
      next: () => {
        this.guardando.set(false);
        this.formAbierto.set(false);
        this.notifier.exito('Deuda creada.');
        this.cargar();
      },
      error: (err: Error) => {
        this.guardando.set(false);
        this.notifier.error(err.message);
      },
    });
  }

  protected async eliminar(deuda: DeudaResumenResponse) {
    const ok = await this.confirm.pedir({
      titulo: 'Eliminar deuda',
      mensaje: `¿Eliminar la deuda con ${deuda.acreedor}?`,
      detalle: 'Se eliminarán también todos los abonos asociados.',
      tipo: 'peligro',
      textoConfirmar: 'Eliminar',
    });
    if (!ok) return;

    this.deudaService.eliminar(deuda.id).subscribe({
      next: () => {
        this.notifier.exito('Deuda eliminada.');
        this.cargar();
      },
      error: (err: Error) => this.notifier.error(err.message),
    });
  }

  protected porcentaje(tasa: number): string {
    return (tasa * 100).toFixed(2) + '%';
  }

  protected errorEn(campo: string): string | null {
    const control = this.form.get(campo);
    if (!control || !control.touched || !control.errors) {
      return null;
    }
    if (control.errors['required']) return 'Campo obligatorio.';
    if (control.errors['min']) return `Mínimo ${control.errors['min'].min}.`;
    if (control.errors['max']) return `Máximo ${control.errors['max'].max}.`;
    if (control.errors['maxlength']) return `Máximo ${control.errors['maxlength'].requiredLength} caracteres.`;
    return 'Valor inválido.';
  }
}
