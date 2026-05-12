import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import {
  DeudaDetalleResponse,
  DeudaRequest,
  DeudaResumenResponse,
} from './models';

@Injectable({ providedIn: 'root' })
export class DeudaService {
  private readonly api = inject(ApiService);

  listar() {
    return this.api.get<DeudaResumenResponse[]>('/deudas');
  }

  obtener(id: number | string) {
    return this.api.get<DeudaDetalleResponse>(`/deudas/${id}`);
  }

  crear(payload: DeudaRequest) {
    return this.api.post<DeudaResumenResponse>('/deudas', payload);
  }

  actualizar(id: number | string, payload: DeudaRequest) {
    return this.api.put<DeudaResumenResponse>(`/deudas/${id}`, payload);
  }

  eliminar(id: number | string) {
    return this.api.delete(`/deudas/${id}`);
  }
}
