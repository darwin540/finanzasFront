import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ResumenService } from '../../core/resumen.service';
import { NotifierService } from '../../core/notifier.service';
import { ResumenFinancieroResponse } from '../../core/models';
import { MontoPipe } from '../../shared/monto.pipe';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, RouterLink, MontoPipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  private readonly resumenService = inject(ResumenService);
  private readonly notifier = inject(NotifierService);

  protected readonly resumen = signal<ResumenFinancieroResponse | null>(null);
  protected readonly cargando = signal(false);

  protected readonly mayorGasto = computed(() => {
    const r = this.resumen();
    if (!r || r.gastosPorCategoria.length === 0) return null;
    return [...r.gastosPorCategoria].sort((a, b) => b.total - a.total)[0];
  });

  constructor() {
    this.cargar();
  }

  protected cargar() {
    this.cargando.set(true);
    this.resumenService.obtener().subscribe({
      next: (r) => {
        this.resumen.set(r);
        this.cargando.set(false);
      },
      error: (err: Error) => {
        this.cargando.set(false);
        this.notifier.error(err.message);
      },
    });
  }
}
