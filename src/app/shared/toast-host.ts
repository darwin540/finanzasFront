import { Component, inject } from '@angular/core';
import { NotifierService } from '../core/notifier.service';

@Component({
  selector: 'app-toast-host',
  template: `
    <div class="toast-stack">
      @for (toast of notifier.toasts(); track toast.id) {
        <div class="toast toast-{{ toast.tipo }}" (click)="notifier.descartar(toast.id)">
          {{ toast.mensaje }}
        </div>
      }
    </div>
  `,
})
export class ToastHost {
  protected readonly notifier = inject(NotifierService);
}
