import { Injectable, signal } from '@angular/core';

export type ConfirmTipo = 'info' | 'peligro' | 'advertencia';

export interface ConfirmConfig {
  titulo: string;
  mensaje: string;
  detalle?: string;
  textoConfirmar?: string;
  textoCancelar?: string;
  tipo?: ConfirmTipo;
}

interface ConfirmState extends ConfirmConfig {
  resolve: (value: boolean) => void;
}

@Injectable({ providedIn: 'root' })
export class ConfirmService {
  readonly estado = signal<ConfirmState | null>(null);

  pedir(config: ConfirmConfig): Promise<boolean> {
    return new Promise<boolean>((resolve) => {
      this.estado.set({ ...config, resolve });
    });
  }

  responder(valor: boolean): void {
    const actual = this.estado();
    if (!actual) {
      return;
    }
    actual.resolve(valor);
    this.estado.set(null);
  }
}
