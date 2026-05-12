import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { HealthResponse } from './models';

@Injectable({ providedIn: 'root' })
export class HealthService {
  private readonly api = inject(ApiService);

  health() {
    return this.api.get<HealthResponse>('/health');
  }
}
