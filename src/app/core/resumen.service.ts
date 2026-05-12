import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { ResumenFinancieroResponse } from './models';

@Injectable({ providedIn: 'root' })
export class ResumenService {
  private readonly api = inject(ApiService);

  obtener() {
    return this.api.get<ResumenFinancieroResponse>('/resumen');
  }
}
