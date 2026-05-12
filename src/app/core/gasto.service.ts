import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { GastoResponse, MovimientoRequest } from './models';

@Injectable({ providedIn: 'root' })
export class GastoService {
  private readonly api = inject(ApiService);

  listar() {
    return this.api.get<GastoResponse[]>('/gastos');
  }

  crear(payload: MovimientoRequest) {
    return this.api.post<GastoResponse>('/gastos', payload);
  }

  actualizar(id: number, payload: MovimientoRequest) {
    return this.api.put<GastoResponse>(`/gastos/${id}`, payload);
  }

  eliminar(id: number) {
    return this.api.delete(`/gastos/${id}`);
  }
}
