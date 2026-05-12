import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import {
  IngresoResponse,
  MovimientoRequest,
  PrestamoRecibidoRequest,
  PrestamoRecibidoResponse,
} from './models';

@Injectable({ providedIn: 'root' })
export class IngresoService {
  private readonly api = inject(ApiService);

  listar() {
    return this.api.get<IngresoResponse[]>('/ingresos');
  }

  crear(payload: MovimientoRequest) {
    return this.api.post<IngresoResponse>('/ingresos', payload);
  }

  crearPrestamoRecibido(payload: PrestamoRecibidoRequest) {
    return this.api.post<PrestamoRecibidoResponse>(
      '/ingresos/prestamo-recibido',
      payload
    );
  }

  actualizar(id: number, payload: MovimientoRequest) {
    return this.api.put<IngresoResponse>(`/ingresos/${id}`, payload);
  }

  eliminar(id: number) {
    return this.api.delete(`/ingresos/${id}`);
  }
}
