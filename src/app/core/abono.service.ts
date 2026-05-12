import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { AbonoDetalleResponse, AbonoRequest } from './models';

@Injectable({ providedIn: 'root' })
export class AbonoService {
  private readonly api = inject(ApiService);

  listar(deudaId?: number) {
    return this.api.get<AbonoDetalleResponse[]>('/abonos', { deudaId });
  }

  crear(payload: AbonoRequest) {
    return this.api.post<AbonoDetalleResponse>('/abonos', payload);
  }

  actualizar(id: number, payload: AbonoRequest) {
    return this.api.put<AbonoDetalleResponse>(`/abonos/${id}`, payload);
  }

  eliminar(id: number) {
    return this.api.delete(`/abonos/${id}`);
  }
}
