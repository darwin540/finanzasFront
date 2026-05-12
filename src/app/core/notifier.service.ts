import { Injectable, signal } from '@angular/core';

export type ToastTipo = 'success' | 'error' | 'info';

export interface Toast {
  id: number;
  tipo: ToastTipo;
  mensaje: string;
}

@Injectable({ providedIn: 'root' })
export class NotifierService {
  private secuencia = 0;
  readonly toasts = signal<Toast[]>([]);

  exito(mensaje: string) {
    this.empujar('success', mensaje);
  }

  error(mensaje: string) {
    this.empujar('error', mensaje);
  }

  info(mensaje: string) {
    this.empujar('info', mensaje);
  }

  descartar(id: number) {
    this.toasts.update((list) => list.filter((t) => t.id !== id));
  }

  private empujar(tipo: ToastTipo, mensaje: string) {
    const id = ++this.secuencia;
    this.toasts.update((list) => [...list, { id, tipo, mensaje }]);
    setTimeout(() => this.descartar(id), 4500);
  }
}
