import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { CategoriasRequest, CategoriasResponse } from './models';

@Injectable({ providedIn: 'root' })
export class CategoriaService {
  private readonly api = inject(ApiService);

  listar() {
    return this.api.get<CategoriasResponse>('/categorias');
  }

  actualizar(payload: CategoriasRequest) {
    return this.api.put<CategoriasResponse>('/categorias', payload);
  }
}
