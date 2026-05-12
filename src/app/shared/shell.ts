import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { HealthService } from '../core/health.service';
import { ConfirmDialog } from './confirm-dialog';
import { ToastHost } from './toast-host';

@Component({
  selector: 'app-shell',
  imports: [RouterLink, RouterLinkActive, RouterOutlet, ToastHost, ConfirmDialog],
  templateUrl: './shell.html',
  styleUrl: './shell.scss',
})
export class Shell {
  private readonly healthService = inject(HealthService);

  protected readonly apiOnline = signal<boolean | null>(null);
  protected readonly apiVersion = signal<string>('');

  protected readonly nav = [
    { path: '/dashboard', label: 'Resumen', icon: '◆' },
    { path: '/ingresos', label: 'Ingresos', icon: '↗' },
    { path: '/gastos', label: 'Gastos', icon: '↘' },
    { path: '/deudas', label: 'Deudas', icon: '⊟' },
    { path: '/categorias', label: 'Categorías', icon: '☰' },
  ];

  constructor() {
    this.checkApi();
  }

  protected checkApi() {
    this.apiOnline.set(null);
    this.healthService.health().subscribe({
      next: (h) => {
        this.apiOnline.set(true);
        this.apiVersion.set(`${h.application} ${h.version}`);
      },
      error: () => {
        this.apiOnline.set(false);
        this.apiVersion.set('');
      },
    });
  }
}
